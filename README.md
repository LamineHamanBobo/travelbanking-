# TravelBanking

Système d'apurement intelligent pour Ecobank, conforme à la **circulaire BEAC n°004/GR/2022**.

Lorsqu'un client Ecobank voyage hors zone CEMAC et paie par carte, il dispose de
**37 jours calendaires à compter de sa PREMIÈRE transaction** pour justifier ses
dépenses. Ce délai est **UNIQUE et GLOBAL par client** — un seul compteur calculé
depuis la première transaction, jamais un délai par transaction. Sans justification
dans ce délai, Ecobank bloque la carte du client (risque d'amende administrative de
100 % du montant non justifié).

## Principe fondamental — Human in the loop

L'IA ne fait que du **pré-apurement** : elle identifie les transactions justifiables
et calcule un score de confiance. **L'agent valide toujours en dernier.** Sans
validation de l'agent, aucune transaction n'est apurée. Ce principe est non négociable.

## Trois acteurs

| Acteur | Interface |
| --- | --- |
| Client voyageur | App mobile Flutter |
| Agent Ops Ecobank | Dashboard web dédié (valide / rejette — décision humaine finale) |
| Superviseur Ecobank | Dashboard web séparé, lecture seule (KPIs uniquement) |

## Stack technique

- **Backend** : FastAPI (Python 3.11), SQLAlchemy async, PostgreSQL (asyncpg)
- **App mobile** : Flutter (BLoC + GoRouter + Dio + Hive + firebase_messaging)
- **Dashboard agent** : React + Vite + Tailwind (port **3001**)
- **Dashboard superviseur** : React + Vite + Tailwind + Recharts (port **3002**)
- **Auth** : JWT (OTP SMS simulé en mode mock — code affiché dans les logs)
- **Stockage documents** : système de fichiers local `backend/uploads/` (mock S3)
- **Notifications** : mock FCM (log console)
- **IA mock** : activée via `MOCK_IA=true`

## Structure

```
travelbanking-/
├── backend/            FastAPI (main.py, models, schemas, auth/, routers/, services/)
├── frontend/
│   ├── agent-dashboard/        React Vite port 3001
│   └── supervisor-dashboard/   React Vite port 3002
├── mobile/             Flutter
├── start.sh / start.bat
```

## Démarrage rapide

### 1. Base de données

```bash
createdb travelbanking
# Le backend crée les tables au démarrage. Lancez-le une fois, puis :
psql travelbanking -f backend/seed.sql
```

### 2. Tout lancer

```bash
./start.sh        # Linux / Mac
start.bat         # Windows
```

Ou manuellement :

```bash
cd backend && python3 -m venv .venv && ./.venv/bin/pip install -r requirements.txt
./.venv/bin/python -m uvicorn main:app --reload --port 8000

cd frontend/agent-dashboard && npm install && npm run dev      # http://localhost:3001
cd frontend/supervisor-dashboard && npm install && npm run dev # http://localhost:3002
cd mobile && flutter pub get && flutter run
```

## Comptes de démonstration

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Agent | `agent.bello@ecobank.cm` | `password123` |
| Superviseur | `superviseur@ecobank.cm` | `password123` |

Clients seedés : `CM-2024-8821` (France), `CM-2024-5543` (Sénégal), `CM-2024-3312` (Belgique).
**OTP mobile mock** : `123456` (aussi affiché dans les logs backend).

## API principales

- `POST /auth/request-otp`, `POST /auth/verify-otp`, `POST /auth/login-agent`
- `GET /transactions/a-apurer` (JWT client) — compteur J+37 global
- `POST /dossiers/upload`, `GET /dossiers/{id}` (JWT client)
- `GET /agent/voyages`, `POST /agent/dossiers/{id}/apurer`, `POST /agent/dossiers/{id}/anomalie`
- `GET /superviseur/kpis|taux-desaccord|activite|alertes`
- `GET /notifications`, `PUT /notifications/{id}/lire`

Docs interactives : http://localhost:8000/docs

## Calcul J+37 (règle critique)

`deadline = MIN(date_transaction du client) + 37 jours` — global par client, jamais
par transaction. Voir `backend/routers/transactions.py`.

## Palette Ecobank

Navy `#002F6C`, Turquoise `#00A3A1`, Background `#F7F7F7`, Rouge `#E24B4A`,
Orange `#EF9F27`, Vert `#1D9E75`, Violet `#534AB7`.
