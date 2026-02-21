#!/bin/bash

# Ocean Hazards Analyzer Local Deployment Script
# This script automates the local setup process.

set -e

echo "Starting local deployment of Ocean Hazards Analyzer..."

# 1. Pull latest changes (if in a git repo)
if [ -d ".git" ]; then
    echo "Pulling latest changes from git..."
    git pull
fi

# 2. Check for .env file
if [ ! -f ".env" ]; then
    echo "Warning: .env file not found. Creating from .env.example..."
    cp .env.example .env
    echo "Please edit the .env file with production credentials before continuing."
    exit 1
fi

# 3. Setup Virtual Environment
if [ ! -d "backend/venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv backend/venv
fi

# 4. Install Dependencies
echo "Installing dependencies..."
source backend/venv/bin/activate
pip install -r backend/requirements.txt

# 5. Run migrations/initialization
echo "Initializing database..."
python backend/init_data.py

# 6. Start Backend
echo "Starting backend..."
nohup uvicorn backend.main:app --host 0.0.0.0 --port 8000 > backend_output.log 2>&1 &

echo "Deployment completed successfully! 🎉"
echo "API is available at http://localhost:8000"
echo "Documentation: http://localhost:8000/docs"
echo "Backend output is logged to backend_output.log"
echo "Note: Ensure PostgreSQL and Redis are running locally."
