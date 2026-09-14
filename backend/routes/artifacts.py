import json
import re
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db

from models.project import Project
from models.user import User
from models.user_story import UserStory
from models.backlog_item import BacklogItem
from models.sprint import Sprint
from models.sprint_item import SprintItem

from auth.dependencies import get_current_user

from rag.generation import generate_project_response


router = APIRouter(
    prefix="/projects",
    tags=["Artifacts"]
)


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def get_owned_project(
    project_id: int,
    db: Session,
    current_user: User
):
    project = (
        db.query(Project)
        .filter(
            Project.id == project_id,
            Project.user_id == current_user.id
        )
        .first()
    )

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return project


def get_project_context(project: Project):
    return f"""
Project name: {project.project_name}
Project description: {project.description or "No description provided"}
Project status: {project.status}
"""


def extract_json(text: str):
    """
    Extract JSON from Gemini's response.

    Handles:
    - normal JSON
    - ```json ... ```
    - ``` ... ```
    """

    text = text.strip()

    # Remove markdown code fences
    text = re.sub(
        r"^```json\s*",
        "",
        text,
        flags=re.IGNORECASE
    )

    text = re.sub(
        r"^```\s*",
        "",
        text
    )

    text = re.sub(
        r"\s*```$",
        "",
        text
    )

    text = text.strip()

    # Try direct JSON
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try extracting a JSON object
    object_match = re.search(
        r"\{.*\}",
        text,
        flags=re.DOTALL
    )

    if object_match:
        try:
            return json.loads(object_match.group())
        except json.JSONDecodeError:
            pass

    # Try extracting a JSON array
    array_match = re.search(
        r"\[.*\]",
        text,
        flags=re.DOTALL
    )

    if array_match:
        try:
            return json.loads(array_match.group())
        except json.JSONDecodeError:
            pass

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="AI returned an invalid JSON response"
    )


# ============================================================
# USER STORIES
# ============================================================

@router.post(
    "/{project_id}/user-stories/generate",
    status_code=status.HTTP_201_CREATED
)
def generate_user_stories(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    query = """
Generate Agile user stories ONLY for the current project described in the Project Context.

IMPORTANT GROUNDING RULES:

- The Project Context is the primary source of truth.
- Generate stories based ONLY on the project's name, description, and requirements discussed in the conversation history.
- Do NOT assume that the project is a generic software project, SaaS platform, project-management tool, workspace platform, or task-management application.
- Do NOT introduce unrelated features such as workspaces, Kanban boards, task management, subscriptions, billing, webhooks, calendar integrations, @mentions, or generic project analytics unless they are explicitly part of the current project.
- Do NOT copy functionality from other types of applications that is not relevant to the current project.
- If the project is a cab booking application, generate cab-booking-specific stories such as rider, driver, booking, scheduled rides, cancellation, ratings, ride history, and related functionality ONLY when supported by the project context or conversation.
- Use the conversation history to incorporate requirements that the user has previously discussed.
- Every user story must be traceable to information in the current project or conversation.
- Do not invent arbitrary business rules, fees, limits, thresholds, integrations, or features that the user has not specified.
- If a detail is not provided, keep the story general rather than inventing a specific rule.

Generate a complete but focused set of user stories covering the major actors and functionality that are actually supported by the current project.

Return ONLY valid JSON.

Use exactly this structure:

{
  "user_stories": [
    {
      "title": "Short feature-focused title",
      "description": "As a [specific user/actor], I want [specific project functionality], so that [business/user benefit].",
      "acceptance_criteria": "Clear, testable acceptance criteria based only on supported requirements.",
      "priority": "high",
      "story_points": 5
    }
  ]
}

Requirements:

- Stories must be specific to the current project.
- Identify appropriate actors from the project domain, such as rider, driver, administrator, customer, etc., when supported by the project.
- Cover the important functionality without adding unrelated functionality.
- Use standard Agile user-story format.
- Acceptance criteria must be concrete and testable.
- Priority must be one of:
  low, medium, high
- Story points should normally be:
  1, 2, 3, 5, 8, or 13.
- Do not include Markdown.
- Do not include explanations outside the JSON.
"""

    result = generate_project_response(
        db=db,
        query=query,
        project_context=get_project_context(project)
    )

    data = extract_json(result["answer"])

    stories = data.get("user_stories")

    if not isinstance(stories, list) or not stories:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AI did not generate valid user stories"
        )

    created_stories = []

    for story in stories:
        user_story = UserStory(
            project_id=project_id,
            title=story.get(
                "title",
                "Untitled User Story"
            ),
            description=story.get("description"),
            acceptance_criteria=story.get(
                "acceptance_criteria"
            ),
            priority=story.get(
                "priority",
                "medium"
            ),
            story_points=story.get("story_points")
        )

        db.add(user_story)
        created_stories.append(user_story)

    db.commit()

    for story in created_stories:
        db.refresh(story)

    return created_stories


# ============================================================
# PRODUCT BACKLOG
# ============================================================

@router.post(
    "/{project_id}/backlog/generate",
    status_code=status.HTTP_201_CREATED
)
def generate_backlog(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    stories = (
        db.query(UserStory)
        .filter(
            UserStory.project_id == project_id
        )
        .order_by(UserStory.id)
        .all()
    )

    if not stories:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Generate user stories before "
                "generating the backlog"
            )
        )

    story_context = "\n".join(
        [
            f"""
User Story ID: {story.id}
Title: {story.title}
Description: {story.description or ""}
Priority: {story.priority}
Story Points: {story.story_points or ""}
"""
            for story in stories
        ]
    )

    query = f"""
Create a Product Backlog for this project
using the existing user stories below.

Existing User Stories:

{story_context}

Return ONLY valid JSON.

Use exactly this structure:

{{
  "backlog_items": [
    {{
      "user_story_id": 1,
      "title": "Backlog item title",
      "description": "Detailed implementation task",
      "item_type": "task",
      "priority": "high",
      "status": "todo",
      "story_points": 3
    }}
  ]
}}

Requirements:

- Every backlog item should be related to an existing user story.
- user_story_id MUST be one of the IDs provided above.
- Break large user stories into practical implementation tasks.
- item_type can be:
  task, feature, bug, research
- priority can be:
  low, medium, high
- status should initially be:
  todo
- Story points should normally be:
  1, 2, 3, 5, 8, or 13.
- Do not include Markdown.
- Do not include explanations outside the JSON.
"""

    result = generate_project_response(
        db=db,
        query=query,
        project_context=get_project_context(project)
    )

    data = extract_json(result["answer"])

    items = data.get("backlog_items")

    if not isinstance(items, list) or not items:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AI did not generate valid backlog items"
        )

    valid_story_ids = {
        story.id
        for story in stories
    }

    created_items = []

    for item in items:
        user_story_id = item.get(
            "user_story_id"
        )

        if user_story_id not in valid_story_ids:
            continue

        backlog_item = BacklogItem(
            project_id=project_id,
            user_story_id=user_story_id,
            title=item.get(
                "title",
                "Untitled Backlog Item"
            ),
            description=item.get("description"),
            item_type=item.get(
                "item_type",
                "task"
            ),
            priority=item.get(
                "priority",
                "medium"
            ),
            status=item.get(
                "status",
                "todo"
            ),
            story_points=item.get(
                "story_points"
            )
        )

        db.add(backlog_item)
        created_items.append(backlog_item)

    if not created_items:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No valid backlog items were generated"
        )

    db.commit()

    for item in created_items:
        db.refresh(item)

    return created_items


# ============================================================
# SPRINT PLAN
# ============================================================

@router.post(
    "/{project_id}/sprints/generate",
    status_code=status.HTTP_201_CREATED
)
def generate_sprints(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    backlog_items = (
        db.query(BacklogItem)
        .filter(
            BacklogItem.project_id == project_id
        )
        .order_by(BacklogItem.id)
        .all()
    )

    if not backlog_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Generate the backlog before "
                "generating sprints"
            )
        )

    backlog_context = "\n".join(
        [
            f"""
Backlog Item ID: {item.id}
Title: {item.title}
Description: {item.description or ""}
Type: {item.item_type}
Priority: {item.priority}
Story Points: {item.story_points or 0}
"""
            for item in backlog_items
        ]
    )

    query = f"""
Create an Agile sprint plan for this project
using the backlog below.

Backlog:

{backlog_context}

Return ONLY valid JSON.

Use exactly this structure:

{{
  "sprints": [
    {{
      "sprint_name": "Sprint 1",
      "goal": "Sprint goal",
      "duration_days": 14,
      "status": "planned",
      "backlog_item_ids": [1, 2, 3]
    }}
  ]
}}

Requirements:

- Organize backlog items logically across sprints.
- Prioritize high-priority and foundational work first.
- Do not assign the same backlog item to multiple sprints.
- backlog_item_ids MUST contain only valid backlog item IDs provided above.
- duration_days should normally be 14.
- status should be planned.
- Do not include Markdown.
- Do not include explanations outside the JSON.
"""

    result = generate_project_response(
        db=db,
        query=query,
        project_context=get_project_context(project)
    )

    data = extract_json(result["answer"])

    sprint_data = data.get("sprints")

    if not isinstance(sprint_data, list) or not sprint_data:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AI did not generate a valid sprint plan"
        )

    valid_backlog_ids = {
        item.id
        for item in backlog_items
    }

    assigned_backlog_ids = set()

    created_sprints = []

    current_start = date.today()

    for index, sprint_data_item in enumerate(
        sprint_data
    ):

        sprint_name = sprint_data_item.get(
            "sprint_name",
            f"Sprint {index + 1}"
        )

        goal = sprint_data_item.get(
            "goal",
            "Complete planned sprint work"
        )

        duration_days = sprint_data_item.get(
            "duration_days",
            14
        )

        try:
            duration_days = int(duration_days)
        except (TypeError, ValueError):
            duration_days = 14

        duration_days = max(
            1,
            duration_days
        )

        current_end = (
            current_start
            + timedelta(days=duration_days - 1)
        )

        sprint = Sprint(
            project_id=project_id,
            sprint_name=sprint_name,
            goal=goal,
            start_date=current_start,
            end_date=current_end,
            status=sprint_data_item.get(
                "status",
                "planned"
            )
        )

        db.add(sprint)

        # We need the generated sprint ID
        # before creating SprintItem rows.
        db.flush()

        backlog_ids = sprint_data_item.get(
            "backlog_item_ids",
            []
        )

        if isinstance(backlog_ids, list):

            for backlog_id in backlog_ids:

                if backlog_id not in valid_backlog_ids:
                    continue

                if backlog_id in assigned_backlog_ids:
                    continue

                sprint_item = SprintItem(
                    sprint_id=sprint.id,
                    backlog_item_id=backlog_id
                )

                db.add(sprint_item)

                assigned_backlog_ids.add(
                    backlog_id
                )

        created_sprints.append(sprint)

        current_start = (
            current_end
            + timedelta(days=1)
        )

    db.commit()

    for sprint in created_sprints:
        db.refresh(sprint)

    return created_sprints