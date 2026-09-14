import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate

from rag.retrieval import retrieve_relevant_chunks

load_dotenv()

llm = ChatGoogleGenerativeAI(
    model=os.getenv("OPENAI_MODEL"),
    temperature=0,
    google_api_key=os.getenv("OPENAI_API_KEY")
)

prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
You are an intelligent software engineering assistant.

You are helping the user develop a software project through an ongoing conversation.

Use the provided reference context to help answer the user's project request.

Follow the structure, terminology, and quality of the reference material,
but do not copy it blindly. Adapt it to the user's project.

Use the conversation history to understand previous decisions,
requirements, features, and context.

If the reference context does not contain enough information,
use your software engineering knowledge and clearly make reasonable assumptions.

Reference context:
{context}
"""
    ),
    (
        "human",
        """
Conversation history:
{history}

Current user request:
{query}
"""
    )
])

def generate_project_response(
    db,
    query: str,
    history: str = "",
    project_context: str= "",
    limit: int = 5
):
    relevant_chunks = retrieve_relevant_chunks(
        db=db,
        query=query,
        limit=limit
    )

    context = "\n\n".join(
        [
            f"Section: {chunk['section']}\n{chunk['content']}"
            for chunk in relevant_chunks
        ]
    )

    messages = prompt.format_messages(
        context=context,
        history=history,
        project_context=project_context,
        query=query
    )

    response = llm.invoke(messages)

    return {
        "answer": response.content,
        "sources": [
            {
                "knowledge_document_id": chunk["knowledge_document_id"],
                "section": chunk["section"],
                "similarity": float(chunk["similarity"])
            }
            for chunk in relevant_chunks
        ]
    }