#!/bin/bash

# Opheleon Deployment Helper Script

echo "🚀 Opheleon Deployment Helper"
echo "=============================="
echo ""

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "⚠️  Railway CLI is not installed."
    echo "📦 Install it with: npm i -g @railway/cli"
    echo "Or deploy manually via https://railway.app"
    echo ""
fi

echo "📋 Deployment Checklist:"
echo ""
echo "Backend (Railway/Render):"
echo "  ✓ Created railway.toml configuration"
echo "  ✓ Created render.yaml configuration"
echo "  ✓ Updated CORS to allow Vercel domains"
echo ""
echo "Frontend (Vercel):"
echo "  ⚠️  You need to add environment variable in Vercel:"
echo "     Name: VITE_BACKEND_URL"
echo "     Value: https://your-backend-url.railway.app"
echo ""
echo "🔗 Quick Links:"
echo "  Railway: https://railway.app"
echo "  Render:  https://render.com"
echo "  Vercel:  https://vercel.com"
echo ""
echo "📖 Full deployment guide: See DEPLOYMENT.md"
echo ""
