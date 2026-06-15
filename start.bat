@echo off
echo Lancement TravelBanking...
cd backend && pip install -r requirements.txt && start cmd /k python -m uvicorn main:app --reload --port 8000
cd ../frontend/agent-dashboard && npm install && start cmd /k npm run dev
cd ../supervisor-dashboard && npm install && start cmd /k npm run dev
echo Systeme lance !
echo Backend    : http://localhost:8000
echo Agent      : http://localhost:3001
echo Superviseur: http://localhost:3002
pause
