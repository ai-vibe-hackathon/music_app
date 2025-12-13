# Opheleon Setup Guide

This guide explains how to set up and run the Opheleon application using Docker.

## Quick Start

The easiest way to set up the entire application is to use the automated setup script:

```bash
./setup.sh
```

This single command will:
1. Tear down existing containers (preserving volumes/data)
2. Build and start all services (PostgreSQL, Redis, Backend, Frontend, pgAdmin, Redis Commander)
3. Wait for all services to be healthy
4. Run all database migrations from `server/migrations/`
5. Populate Redis cache with initial data
6. Display service URLs and credentials

The script is **idempotent**, meaning you can run it multiple times safely. It will skip migrations that have already been applied.

### Clean Slate Setup

If you want to start completely fresh (deleting all data and volumes):

```bash
./setup.sh --clean
```

**WARNING**: This will delete all database data, Redis cache, and Docker volumes. Use with caution!

## What Gets Set Up

### Services
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3002
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **pgAdmin**: http://localhost:5050 (Database management UI)
- **Redis Commander**: http://localhost:8081 (Redis management UI)

### Credentials

**PostgreSQL Database:**
- Host: localhost
- Port: 5432
- Database: opheleon
- Username: opheleon_user
- Password: opheleon_password

**pgAdmin:**
- Email: admin@opheleon.local
- Password: admin

## Manual Setup (Alternative)

If you prefer to run commands manually:

```bash
# 1. Start all services
docker-compose up -d

# 2. Wait for PostgreSQL to be ready
docker exec opheleon_postgres pg_isready -U opheleon_user -d opheleon

# 3. Run migrations manually
cd server/migrations
for file in *.sql; do
  docker exec -i opheleon_postgres psql -U opheleon_user -d opheleon < "$file"
done
```

## Useful Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Stop Services
```bash
docker-compose down
```

### Restart Services
```bash
docker-compose restart

# Or restart specific service
docker-compose restart backend
```

### Rebuild Services
```bash
docker-compose up -d --build
```

### Access Database
```bash
# PostgreSQL CLI
docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon

# Or use pgAdmin at http://localhost:5050
```

### Access Redis
```bash
# Redis CLI
docker exec -it opheleon_redis redis-cli

# Or use Redis Commander at http://localhost:8081
```

## Migrations

All database migration files are located in `server/migrations/` and are named with a numeric prefix (e.g., `000_main_schema.sql`, `001_create_music_tables.sql`, etc.).

Migrations are run automatically in alphabetical order by the setup script. Each migration uses `CREATE TABLE IF NOT EXISTS` and similar idempotent SQL commands, so they can be run multiple times safely.

### Adding New Migrations

1. Create a new `.sql` file in `server/migrations/` with the next sequential number
2. Use idempotent SQL commands (IF NOT EXISTS, ON CONFLICT, etc.)
3. Run `./setup.sh` to apply the migration

## Troubleshooting

### Docker not running
**Error**: "Docker is not running"
**Solution**: Start Docker Desktop and try again

### Port conflicts
**Error**: "Port already in use"
**Solution**: Stop other services using the same ports (3001, 3002, 5432, 6379, 5050, 8081) or modify the ports in `docker-compose.yml`

### Migration errors
**Error**: Migration fails
**Solution**: Check the error message. If it says "already exists", the migration was already applied. Otherwise, check the SQL syntax in the migration file.

### Services not starting
**Error**: Service fails to start
**Solution**: 
```bash
# Check logs
docker-compose logs [service-name]

# Rebuild from scratch
docker-compose down -v  # WARNING: This deletes all data
docker-compose up -d --build
```

## Development Workflow

1. **Initial setup**: Run `./setup.sh`
2. **Make changes**: Edit code in `src/` or `server/`
3. **Services auto-reload**: Frontend and backend will automatically reload
4. **Add migrations**: Create new migration files in `server/migrations/`
5. **Apply migrations**: Run `./setup.sh` again

## Notes

- The frontend and backend containers have hot-reload enabled
- Database data persists in Docker volumes even when containers are stopped
- Redis data also persists in Docker volumes
- To completely reset the application, run: `docker-compose down -v` (WARNING: This deletes all data)
