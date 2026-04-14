"""RAG 服务 - 用于心理学知识库的检索增强生成"""

import logging
from typing import List, Dict, Optional, Tuple
from pathlib import Path

from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import Chroma
from langchain.document_loaders import TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.retrievers import ContextualCompressionRetriever
from langchain.retrievers.document_compressors import LLMChainExtractor
from langchain.chat_models import ChatOpenAI

from app.config import get_settings

logger = logging.getLogger(__name__)


class RAGService:
    """RAG 服务类"""
    
    def __init__(self):
        self.settings = get_settings()
        self.vector_store = None
        self.retriever = None
        self._initialize()
    
    def _initialize(self):
        """初始化 RAG 服务"""
        try:
            # 确保知识库目录存在
            knowledge_base_dir = Path(__file__).parent.parent / "knowledge_base"
            knowledge_base_dir.mkdir(exist_ok=True)
            
            # 初始化向量存储
            embeddings = OpenAIEmbeddings(
                api_key=self.settings.openai_api_key,
                base_url=self.settings.openai_base_url
            )
            
            self.vector_store = Chroma(
                persist_directory=str(knowledge_base_dir / "chroma_db"),
                embedding_function=embeddings
            )
            
            # 初始化检索器
            llm = ChatOpenAI(
                api_key=self.settings.openai_api_key,
                base_url=self.settings.openai_base_url,
                model_name=self.settings.openai_model
            )
            
            compressor = LLMChainExtractor.from_llm(llm)
            self.retriever = ContextualCompressionRetriever(
                base_compressor=compressor,
                base_retriever=self.vector_store.as_retriever(
                    search_type="similarity",
                    search_kwargs={"k": 3}
                )
            )
            
            # 检查知识库是否需要初始化
            if self._is_knowledge_base_empty():
                self._initialize_knowledge_base()
                
            logger.info("RAG 服务初始化成功")
            
        except Exception as e:
            logger.error(f"RAG 服务初始化失败: {e}")
            self.vector_store = None
            self.retriever = None
    
    def _is_knowledge_base_empty(self) -> bool:
        """检查知识库是否为空"""
        try:
            count = self.vector_store._collection.count()
            return count == 0
        except Exception:
            return True
    
    def _initialize_knowledge_base(self):
        """初始化心理学知识库"""
        logger.info("初始化心理学知识库...")
        
        # 创建知识库文档
        knowledge_docs = self._create_knowledge_documents()
        
        # 分割文档
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
        split_docs = text_splitter.split_documents(knowledge_docs)
        
        # 向量化并存储
        self.vector_store.add_documents(split_docs)
        self.vector_store.persist()
        
        logger.info(f"知识库初始化完成，添加了 {len(split_docs)} 个文档片段")
    
    def _create_knowledge_documents(self) -> List:
        """从多个文档中读取心理学知识库内容"""
        from langchain.docstore.document import Document
        
        documents = []
        knowledge_base_dir = Path(__file__).parent.parent / "knowledge_base" / "docs"
        
        # 文档配置
        doc_configs = [
            {"file": "anxiety.md", "category": "anxiety", "title": "焦虑倾向"},
            {"file": "depression.md", "category": "depression", "title": "抑郁倾向"},
            {"file": "bipolar.md", "category": "bipolar", "title": "双相情感障碍风险"},
            {"file": "mental_health.md", "category": "general", "title": "心理健康基础知识"}
        ]
        
        for config in doc_configs:
            doc_path = knowledge_base_dir / config["file"]
            if doc_path.exists():
                try:
                    content = doc_path.read_text(encoding="utf-8")
                    documents.append(
                        Document(
                            page_content=content,
                            metadata={"category": config["category"], "title": config["title"]}
                        )
                    )
                    logger.info(f"成功加载知识库文档: {config['file']}")
                except Exception as e:
                    logger.error(f"加载知识库文档失败 {config['file']}: {e}")
            else:
                logger.warning(f"知识库文档不存在: {doc_path}")
        
        return documents
    
    def retrieve_relevant_information(self, query: str) -> List[Dict]:
        """检索与查询相关的信息"""
        if not self.retriever:
            logger.warning("RAG 服务未初始化，无法检索信息")
            return []
        
        try:
            # 扩展查询以提高检索效果
            enhanced_query = self._enhance_query(query)
            
            # 检索相关文档
            docs = self.retriever.get_relevant_documents(enhanced_query)
            
            # 格式化结果
            results = []
            for doc in docs:
                results.append({
                    "content": doc.page_content,
                    "metadata": doc.metadata,
                    "score": getattr(doc, "score", None)
                })
            
            return results
            
        except Exception as e:
            logger.error(f"检索信息失败: {e}")
            return []
    
    def _enhance_query(self, query: str) -> str:
        """增强查询以提高检索效果"""
        # 添加相关术语以提高检索准确性
        keyword_mapping = {
            "焦虑": "焦虑 担忧 紧张 压力",
            "抑郁": "抑郁 情绪低落 兴趣减退 失眠",
            "双相": "双相 躁狂 抑郁 情绪波动",
            "情绪": "情绪 心理 心理健康 情感",
            "压力": "压力 焦虑 紧张 应对"
        }
        
        enhanced = query
        for keyword, synonyms in keyword_mapping.items():
            if keyword in query:
                enhanced += f" {synonyms}"
                break
        
        return enhanced
    
    def get_rag_context(self, query: str) -> str:
        """获取 RAG 上下文信息"""
        try:
            relevant_docs = self.retrieve_relevant_information(query)
            
            if not relevant_docs:
                return ""
            
            # 构建上下文
            context_parts = []
            for i, doc in enumerate(relevant_docs[:3]):  # 最多使用3个文档
                title = doc.get("metadata", {}).get("title", "未知")
                content = doc.get("content", "")
                
                # 提取最相关的部分
                relevant_parts = self._extract_relevant_parts(content, query)
                if relevant_parts:
                    context_parts.append(f"【{title}】\n{relevant_parts}")
            
            return "\n\n".join(context_parts)
            
        except Exception as e:
            logger.error(f"获取 RAG 上下文失败: {e}")
            return ""
    
    def _extract_relevant_parts(self, content: str, query: str) -> str:
        """提取文档中与查询最相关的部分"""
        lines = content.split('\n')
        relevant_lines = []
        capture = False
        
        for line in lines:
            # 检查是否包含查询关键词
            if any(keyword in line for keyword in self._get_query_keywords(query)):
                capture = True
                relevant_lines.append(line)
            elif capture and line.strip() and not line.startswith('#'):
                relevant_lines.append(line)
            elif capture and (line.startswith('#') or len(line.strip()) == 0):
                break
        
        if not relevant_lines:
            # 如果没有直接匹配，返回文档开头部分
            return '\n'.join(lines[:10])
        
        return '\n'.join(relevant_lines[:20])  # 最多返回20行
    
    def _get_query_keywords(self, query: str) -> List[str]:
        """提取查询中的关键词"""
        import re
        # 简单的关键词提取
        keywords = re.findall(r'[\u4e00-\u9fa5]+', query)
        return keywords[:5]  # 最多使用5个关键词


rag_service = RAGService()
