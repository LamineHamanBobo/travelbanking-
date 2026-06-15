#!/usr/bin/env bash
set -e
echo "Lancement TravelBanking..."
ROOT="$(cd "$(dirname "$0")" && pwd)"

# Backend
(
  cd "$ROOT/backend"
  python3 -m venv .venv 2>/dev/null || true
  ./.venv/bin/pip install -q -r requirements.txt
  ./.venv/bin/python -m uvicorn main:app --reload --port 8000
) &

# Agent dashboard (port 3001)
(
  cd "$ROOT/frontend/agent-dashboard"
  npm install
  npm run dev
) &

# Supervisor dashboard (port 3002)
(
  cd "$ROOT/frontend/supervisor-dashboard"
  npm install
  npm run dev
) &

echo "Systeme lance !"
echo "Backend    : http://localhost:8000  (docs: /docs)"
echo "Agent      : http://localhost:3001"
echo "Superviseur: http://localhost:3002"
wait
