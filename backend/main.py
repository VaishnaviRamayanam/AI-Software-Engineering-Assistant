from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models

from database import Base, engine
from routes.artifacts import router as artifacts_router
from routes.documents import router as documents_router
from routes.users import router as users_router
from routes.projects import router as projects_router
from routes.conversations import router as conversations_router
from routes.messages import router as messages_router
from routes.user_stories import router as user_stories_router
from routes.backlog_items import router as backlog_items_router
from routes.sprints import router as sprints_router
from routes.sprint_items import router as sprint_items_router
from routes.ai import router as ai_router
from routes.auth import router as auth_router
from routes.conversations import router as conversations_router

app = FastAPI(
    title="AI Software Engineering Assistant API",
    description="Backend API for AI-powered software engineering assistance",
    version="1.0.0"
)
Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(artifacts_router)
app.include_router(documents_router)
app.include_router(users_router)
app.include_router(projects_router)
app.include_router(conversations_router)
app.include_router(messages_router)
app.include_router(user_stories_router)
app.include_router(backlog_items_router)
app.include_router(sprints_router)
app.include_router(sprint_items_router)
app.include_router(ai_router)
app.include_router(auth_router)
app.include_router(conversations_router)


@app.get("/")
def read_root():
    return {
        "message": "AI Software Engineering Assistant API is running!"
    }