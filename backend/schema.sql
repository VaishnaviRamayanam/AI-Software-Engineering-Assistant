-- 1. USERS

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 2. PROJECTS

CREATE TABLE  IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_projects_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);


-- 3. CONVERSATIONS

CREATE TABLE IF NOT EXISTS conversations (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_conversations_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE
);


-- 4. MESSAGES

CREATE TABLE  IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_messages_conversation
        FOREIGN KEY (conversation_id)
        REFERENCES conversations(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_message_role
        CHECK (role IN ('user', 'assistant'))
);


-- 5. DOCUMENTS

CREATE TABLE  IF NOT EXISTS documents (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_documents_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE
);

-- 6. USER STORIES

CREATE TABLE  IF NOT EXISTS user_stories (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,

    title VARCHAR(255) NOT NULL,
    description TEXT,
    acceptance_criteria TEXT,
    priority VARCHAR(50) DEFAULT 'medium',
    story_points INTEGER,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user_stories_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE
);


-- 7. BACKLOG ITEMS

CREATE TABLE IF NOT EXISTS backlog_items (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    user_story_id INTEGER,

    title VARCHAR(255) NOT NULL,
    description TEXT,
    item_type VARCHAR(50) DEFAULT 'task',
    priority VARCHAR(50) DEFAULT 'medium',
    status VARCHAR(50) DEFAULT 'todo',
    story_points INTEGER,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_backlog_items_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_backlog_items_user_story
        FOREIGN KEY (user_story_id)
        REFERENCES user_stories(id)
        ON DELETE SET NULL
);


-- 8. SPRINTS

CREATE TABLE IF NOT EXISTS sprints (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,

    sprint_name VARCHAR(255) NOT NULL,
    goal TEXT,
    start_date DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'planned',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sprints_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE CASCADE
);


-- 9. SPRINT ITEMS

CREATE TABLE IF NOT EXISTS sprint_items (
    id SERIAL PRIMARY KEY,
    sprint_id INTEGER NOT NULL,
    backlog_item_id INTEGER NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sprint_items_sprint
        FOREIGN KEY (sprint_id)
        REFERENCES sprints(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_sprint_items_backlog
        FOREIGN KEY (backlog_item_id)
        REFERENCES backlog_items(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_sprint_backlog_item
        UNIQUE (sprint_id, backlog_item_id)
);

-- 10. KNOWLEDGE DOCUMENTS

CREATE TABLE IF NOT EXISTS knowledge_documents (
    id SERIAL PRIMARY KEY,

    title VARCHAR(255) NOT NULL,
    domain VARCHAR(100),
    application_type VARCHAR(100),
    source VARCHAR(255),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 11. DOCUMENT CHUNKS

CREATE TABLE IF NOT EXISTS document_chunks (
    id SERIAL PRIMARY KEY,
    knowledge_document_id INTEGER NOT NULL,

    section VARCHAR(255),
    content TEXT NOT NULL,

    -- OpenAI text-embedding-3-small produces 1536-dimensional vectors
    embedding vector(384),

    metadata JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_document_chunks_knowledge_document
        FOREIGN KEY (knowledge_document_id)
        REFERENCES knowledge_documents(id)
        ON DELETE CASCADE
);