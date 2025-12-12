# Quick Deployment Guide

## TL;DR

1. **Deploy Backend:**
   - Go to [railway.app](https://railway.app)
   - Deploy from GitHub → Select `opheleon` repo
   - Set root directory: `server`
   - Copy the deployed URL

2. **Update Frontend:**
   - Go to Vercel → Your Project → Settings → Environment Variables
   - Add: `VITE_BACKEND_URL` = `https://your-railway-url.railway.app`
   - Redeploy

## That's it! 🎉

See `DEPLOYMENT.md` for detailed instructions.
