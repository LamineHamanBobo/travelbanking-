from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.utils import require_role
from database import get_db
from models import Agent, AuditLog, Client, Dossier, Transaction
from routers.transactions import deadline_and_remaining, first_transaction_date

router = APIRouter(prefix="/superviseur", tags=["superviseur"])


def _month_start():
    now = datetime.utcnow()
    return datetime(now.year, now.month, 1)


@router.get("/kpis")
async def kpis(
    agent: Agent = Depends(require_role("SUPERVISEUR")),
    db: AsyncSession = Depends(get_db),
):
    start = _month_start()

    dossiers_soumis = (
        await db.execute(
            select(func.count()).select_from(Dossier).where(Dossier.submitted_at >= start)
        )
    ).scalar() or 0

    apurements_valides = (
        await db.execute(
            select(func.count())
            .select_from(Dossier)
            .where(Dossier.statut == "VALIDE")
            .where(Dossier.apured_at >= start)
        )
    ).scalar() or 0

    rejetes_ia = (
        await db.execute(
            select(func.count())
            .select_from(AuditLog)
            .where(AuditLog.action == "APURE_MODIFIE")
            .where(AuditLog.timestamp >= start)
        )
    ).scalar() or 0

    rejetes_agent = (
        await db.execute(
            select(func.count())
            .select_from(AuditLog)
            .where(AuditLog.action.in_(["REJETE", "ANOMALIE"]))
            .where(AuditLog.timestamp >= start)
        )
    ).scalar() or 0

    # critical dossiers: jours_restants < 7 among non-validated
    res = await db.execute(
        select(Dossier).where(Dossier.statut.notin_(["VALIDE"]))
    )
    critiques = 0
    for d in res.scalars().all():
        first_date = await first_transaction_date(db, d.client_id)
        _, jr = deadline_and_remaining(first_date)
        if jr < 7:
            critiques += 1

    return {
        "dossiers_soumis": dossiers_soumis,
        "apurements_valides": apurements_valides,
        "rejetes_ia": rejetes_ia,
        "rejetes_agent": rejetes_agent,
        "dossiers_critiques_j37": critiques,
    }


@router.get("/taux-desaccord")
async def taux_desaccord(
    agent: Agent = Depends(require_role("SUPERVISEUR")),
    db: AsyncSession = Depends(get_db),
):
    total = (await db.execute(select(func.count()).select_from(AuditLog))).scalar() or 0
    rejets = (
        await db.execute(
            select(func.count()).select_from(AuditLog).where(AuditLog.action.in_(["REJETE", "ANOMALIE"]))
        )
    ).scalar() or 0
    corrections = (
        await db.execute(
            select(func.count()).select_from(AuditLog).where(AuditLog.action == "APURE_MODIFIE")
        )
    ).scalar() or 0

    taux_global = round((rejets + corrections) / total * 100, 2) if total else 0.0
    rejet_pur = round(rejets / total * 100, 2) if total else 0.0
    correction_partielle = round(corrections / total * 100, 2) if total else 0.0

    # per agent
    rows = (
        await db.execute(
            select(
                AuditLog.agent_id,
                func.count().label("total"),
                func.count().filter(AuditLog.action.in_(["REJETE", "ANOMALIE", "APURE_MODIFIE"])).label("desac"),
            ).group_by(AuditLog.agent_id)
        )
    ).all()

    desaccord_par_agent = []
    for agent_id, tot, desac in rows:
        ag = (await db.execute(select(Agent).where(Agent.id == agent_id))).scalar_one_or_none()
        desaccord_par_agent.append(
            {
                "agent_id": str(agent_id) if agent_id else None,
                "agent_nom": f"{ag.prenom} {ag.nom}" if ag else "—",
                "total_dossiers": tot,
                "taux_desaccord_pct": round(desac / tot * 100, 2) if tot else 0.0,
            }
        )

    return {
        "taux_global": taux_global,
        "rejet_pur": rejet_pur,
        "correction_partielle": correction_partielle,
        "desaccord_par_agent": desaccord_par_agent,
    }


@router.get("/activite")
async def activite(
    agent: Agent = Depends(require_role("SUPERVISEUR")),
    db: AsyncSession = Depends(get_db),
):
    start = datetime.utcnow() - timedelta(days=30)
    rows = (
        await db.execute(
            select(AuditLog.action, AuditLog.timestamp).where(AuditLog.timestamp >= start)
        )
    ).all()

    days = {}
    for i in range(30):
        d = (datetime.utcnow() - timedelta(days=29 - i)).strftime("%Y-%m-%d")
        days[d] = {"date": d, "valides": 0, "rejetes_ia": 0, "rejetes_agent": 0, "corrections": 0}

    for action, ts in rows:
        key = ts.strftime("%Y-%m-%d")
        if key not in days:
            continue
        if action == "APURE":
            days[key]["valides"] += 1
        elif action == "APURE_MODIFIE":
            days[key]["corrections"] += 1
        elif action in ("REJETE", "ANOMALIE"):
            days[key]["rejetes_agent"] += 1

    return list(days.values())


@router.get("/alertes")
async def alertes(
    agent: Agent = Depends(require_role("SUPERVISEUR")),
    db: AsyncSession = Depends(get_db),
):
    clients = (await db.execute(select(Client))).scalars().all()
    out = []
    for cl in clients:
        first_date = await first_transaction_date(db, cl.id)
        if not first_date:
            continue
        _, jr = deadline_and_remaining(first_date)
        if jr >= 7:
            continue
        total = (
            await db.execute(
                select(func.coalesce(func.sum(Transaction.montant), 0))
                .where(Transaction.client_id == cl.id)
                .where(Transaction.statut == "A_APURER")
            )
        ).scalar() or 0
        out.append(
            {
                "client": {"nom": cl.nom, "prenom": cl.prenom},
                "client_nom": f"{cl.prenom} {cl.nom}",
                "pays_destination": None,
                "jours_restants": jr,
                "montant_total": float(total),
            }
        )
    out.sort(key=lambda x: x["jours_restants"])
    return out
