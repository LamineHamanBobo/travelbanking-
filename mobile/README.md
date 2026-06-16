# TravelBanking Mobile

Flutter client for the TravelBanking FastAPI backend.

## Backend URL

Configured in `lib/core/api_client.dart`:

- `http://localhost:8000` (default — iOS simulator / desktop / web)
- `http://10.0.2.2:8000` (Android emulator — commented alternative)

## Mock auth

The backend runs in mock mode: the OTP code is always **123456**.
FCM is also mocked, so `lib/services/notification_service.dart` is a logging stub.

## Run

Flutter is required (not bundled here):

```bash
flutter pub get
flutter run
```

## Stack

BLoC (flutter_bloc), GoRouter, Dio, Hive, flutter_secure_storage,
image_picker, firebase_messaging (stub).

## Flow

1. `/auth` — request + verify OTP, stores JWT in secure storage.
2. `/transactions` — global J+37 counter card + list to clear.
3. `/upload` — pick document images, multipart upload, IA analysis.
4. `/result/:dossierId` — IA score, pre-cleared txns, agent message,
   uncovered txns; polls every 30s until VALIDE / ANOMALIE.
