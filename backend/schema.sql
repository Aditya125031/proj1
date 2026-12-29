CREATE TABLE users(
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()

);

CREATE TABLE workspaces(
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    name VARCHAR(10) NOT NULL,
    UNIQUE (user_id,name)
);

CREATE TABLE PROJECTS(
    id SERIAL PRIMARY KEY,
    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE
    name VARCHAR(100) NOT NULL,
    UNIQUE (workspace_id,name)
);

CREAT TABLE taska(
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL.
    description TEXT,
    priority VARCHAR(10) NOTNULL DEFAULT 'medium'
             CHECK (priority IN('low','medium', 'high')),
    status VARCHAR(20) NOT NULL DEFAULT 'todo'
             CHECK (status IN('todo','in_progress','completed')),
    due_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_tasks_project_status ON tasks (project_id,status);

