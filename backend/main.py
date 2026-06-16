import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from auth.router import router as auth_router
from routers.transactions import router as transactions_router
from routers.dossiers import router as dossiers_router
from routers.agent import router as agent_router
from routers.superviseur import router as superviseur_router
from routers.notifications import router as notifications_router

load_dotenv()

app = FastAPI(
    title="TravelBanking API",
    description="Système d'apurement intelligent — conforme circulaire BEAC n°004/GR/2022",
    version="1.0.0",
)

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3001,http://localhost:3002")
origins = [o.strip() for o in cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"],  # mobile/dev: allow all in mock mode
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(dossiers_router)
app.include_router(agent_router)
app.include_router(superviseur_router)
app.include_router(notifications_router)


@app.on_event("startup")
async def on_startup():
    # Create tables if they don't exist (dev convenience; use seed.sql for data)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


@app.get("/")
async def root():
    return {"service": "TravelBanking API", "status": "ok"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
