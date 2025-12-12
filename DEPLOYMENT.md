# Deployment Guide for Opheleon

## Backend Deployment (Railway.app)

### Option 1: Railway.app (Recommended)

1. **Sign up for Railway**
   - Go to https://railway.app
   - Sign up with your GitHub account

2. **Deploy Backend**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose the `opheleon` repository
   - Railway will auto-detect the Docker setup

3. **Configure Service**
   - Service name: `opheleon-backend`
   - Root directory: `server`
   - Railway will use the `server/Dockerfile`
   - Port 3002 will be auto-detected

4. **Get Your Backend URL**
   - After deployment, Railway will provide a URL like:
   - `https://opheleon-backend-production.up.railway.app`
   - Copy this URL!

5. **Update CORS in server.js** (if needed)
   - Add your Vercel frontend URL to the CORS origins array
   - Push changes to trigger rebuild

### Option 2: Render.com

1. Go to https://render.com
2. Create a new "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Root Directory: `server`
   - Environment: Docker
   - Use the `render.yaml` configuration file
5. Deploy and copy the service URL

---

## Frontend Deployment (Vercel)

### Update Environment Variable

1. **Go to Vercel Dashboard**
   - Navigate to your project
   - Go to Settings → Environment Variables

2. **Add/Update Variable**
   - Name: `VITE_BACKEND_URL`
   - Value: `https://your-backend-url.railway.app`
   - Apply to: Production, Preview, Development

3. **Redeploy**
   - Go to Deployments
   - Click on the latest deployment
   - Click "Redeploy"
   - Or push a new commit to trigger deployment

---

## Alternative: All-in-One Deployment

### Deploy Both on Railway

If you prefer to keep everything in one place:

1. Deploy backend as described above
2. Deploy frontend as a separate service:
   - Create new service in same project
   - Root directory: `.` (root)
   - Build Command: `npm run build`
   - Start Command: `npm run preview` (or use static serving)

3. Set environment variable in frontend service:
   - `VITE_BACKEND_URL=https://opheleon-backend-production.up.railway.app`

---

## Testing

After deployment:

1. Visit your frontend URL
2. Try loading a YouTube video
3. Check browser console for errors
4. Verify the backend URL is correct

---

## Troubleshooting

### CORS Errors
Update `server/server.js` CORS configuration:
```javascript
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://your-vercel-app.vercel.app',  // Add your Vercel URL
    // ... other origins
  ],
  credentials: true
}))
```

### Backend Not Responding
- Check Railway logs for errors
- Verify PORT environment variable is set correctly
- Ensure yt-dlp and ffmpeg are installed in Docker image

### Environment Variable Not Working
- Make sure variable name is exactly: `VITE_BACKEND_URL`
- Redeploy after adding the variable
- Clear browser cache

---

## Cost Estimate

**Railway Free Tier:**
- 500 hours/month
- $5 credit/month
- Usually enough for personal projects

**Render Free Tier:**
- Spins down after 15 minutes of inactivity
- Slower cold starts
- Unlimited hours

**Vercel Free Tier:**
- 100 GB bandwidth/month
- Unlimited sites
- Perfect for frontend
