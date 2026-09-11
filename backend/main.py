from fastapi import FastAPI
import models
from routes.user_stories import router as user_stories_router
from routes.backlog_items import router as backlog_items_router
from routes.sprints import router as sprints_router
from routes.sprint_items import router as sprint_items_router
from routes.users import router as users_router
from routes.projects import router as projects_router
from routes.conversations import router as conversations_router
from routes.messages import router as messages_router
from routes.ai import router as ai_router
app = FastAPI(
    title="AI Software Engineering Assistant API",
    description="Backend API for AI-powered software engineering assistance",
    version="1.0.0"
)


@app.get("/")
def read_root():
    return {
        "message": "AI Software Engineering Assistant API is running!"
    }


app.include_router(users_router)
app.include_router(projects_router)
app.include_router(conversations_router)
app.include_router(messages_router)
app.include_router(user_stories_router)
app.include_router(backlog_items_router)
app.include_router(sprints_router)
app.include_router(sprint_items_router)
app.include_router(ai_router)