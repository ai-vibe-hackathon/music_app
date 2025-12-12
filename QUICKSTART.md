# 🚀 Opheleon Quick Reference

## One-Command Setup

```bash
./setup.sh
```

That's it! Everything will be running and ready to use.

---

## What Gets Set Up

✅ **Frontend** - http://localhost:3001
✅ **Backend API** - http://localhost:3002
✅ **PostgreSQL** - localhost:5432
✅ **Redis Cache** - localhost:6379
✅ **pgAdmin** - http://localhost:5050
✅ **Redis Commander** - http://localhost:8081
✅ **10 Test Users** - With complete profiles and data
✅ **Database Schema** - All tables, views, and indexes
✅ **Redis Cache** - Pre-populated with user data

---

## Quick Commands

### Start/Stop

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# Restart a service
docker-compose restart backend
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
```

### Database Access

```bash
# Connect to PostgreSQL
docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon

# Connect to Redis
docker exec -it opheleon_redis redis-cli
```

---

## Admin Tools

### pgAdmin (PostgreSQL)
**URL:** http://localhost:5050
**Email:** admin@opheleon.local
**Password:** admin

**Add Server:**
- Host: `postgres`
- Port: `5432`
- Database: `opheleon`
- Username: `opheleon_user`
- Password: `opheleon_password`

### Redis Commander
**URL:** http://localhost:8081
No login required

---

## Connection Strings

### For Backend (.env)
```bash
DATABASE_URL=postgresql://opheleon_user:opheleon_password@postgres:5432/opheleon
REDIS_URL=redis://redis:6379
```

### For Local Development
```bash
DATABASE_URL=postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon
REDIS_URL=redis://localhost:6379
```

---

## Test Users

Login with any of these usernames:

- **LegendaryUser** - 580 games, 18,750 coins
- **ProGamer2025** - 450 games, 12,450 coins
- **GrooveKing** - 210 games, 5,670 coins
- **RhythmMaster** - 125 games, 3,250 coins
- **DinoRunner** - 98 games, 1,890 coins
- **MusicLover99** - 82 games, 4,120 coins
- **ChillVibes** - 62 games, 1,250 coins
- **BeatSeeker** - 156 games, 2,560 coins
- **CasualPlayer** - 35 games, 890 coins
- **NewbieBeat** - 12 games, 320 coins

---

## Troubleshooting

### Services won't start?
```bash
# Check Docker is running
docker info

# Check port conflicts
lsof -i :3001
lsof -i :3002
lsof -i :5432
lsof -i :6379
```

### Need to reset everything?
```bash
docker-compose down -v
./setup.sh
```

### Check service health
```bash
docker-compose ps
curl http://localhost:3002/health
```

---

## Next Steps

1. ✅ Run `./setup.sh`
2. ✅ Open http://localhost:3001
3. ✅ Play games and earn coins!
4. ✅ Check your profile at /profile
5. ✅ View leaderboards
6. ✅ Favorite some playlists

---

## Documentation

- **[Full README](README.md)** - Complete documentation
- **[Database Guide](database/SETUP_GUIDE.md)** - Database setup
- **[Server Config](server/CONFIG.md)** - Backend configuration
- **[Redis Strategy](database/redis-strategy.md)** - Caching details
