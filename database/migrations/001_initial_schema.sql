-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'reader', -- visitor, reader, contributor, admin, owner
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table (The 12 Departments)
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);

-- Languages Table
CREATE TABLE IF NOT EXISTS languages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    is_rtl BOOLEAN DEFAULT FALSE -- For Arabic support
);

-- Authors Table
CREATE TABLE IF NOT EXISTS authors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Publications Table
CREATE TABLE IF NOT EXISTS publications (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    language_id INT REFERENCES languages(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
    contributor_id INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Publication Authors (Many-to-Many)
CREATE TABLE IF NOT EXISTS publication_authors (
    publication_id INT REFERENCES publications(id) ON DELETE CASCADE,
    author_id INT REFERENCES authors(id) ON DELETE CASCADE,
    PRIMARY KEY (publication_id, author_id)
);

-- Files Table (For PDFs)
CREATE TABLE IF NOT EXISTS files (
    id SERIAL PRIMARY KEY,
    publication_id INT REFERENCES publications(id) ON DELETE CASCADE,
    file_path VARCHAR(500) NOT NULL,
    file_size INT,
    mime_type VARCHAR(100)
);