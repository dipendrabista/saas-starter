-- Database initialization script for production
-- Creates the database and sets up initial configuration

-- Create database if it doesn't exist
SELECT 'CREATE DATABASE saas_starter'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'saas_starter')\gexec

-- Connect to the database
\c saas_starter;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create indexes for better performance
-- These will be created by Prisma migrations, but we can add some additional ones here

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE saas_starter TO postgres;
