-- Nexus Edge Database Initialization
-- This runs once on first startup

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE nexus_edge TO nexus_user;
GRANT ALL ON SCHEMA public TO nexus_user;
