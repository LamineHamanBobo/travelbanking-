import 'dart:developer' as developer;

import 'package:firebase_messaging/firebase_messaging.dart';

/// Stub notification service.
///
/// The backend FCM is mocked, so this service only logs. A real
/// Firebase Messaging integration (token registration, foreground
/// handlers, etc.) can be wired in later without changing callers.
class NotificationService {
  NotificationService._();

  static final NotificationService instance = NotificationService._();

  String? _fcmToken;

  String? get fcmToken => _fcmToken;

  Future<void> init() async {
    // No-op stub: in a real build this would call
    // Firebase.initializeApp() and request permissions.
    developer.log('NotificationService.init (stub)', name: 'fcm');
    // Provide a deterministic mock token for the backend (mocked) flow.
    _fcmToken = 'mock-fcm-token';
  }

  Future<String?> getToken() async {
    developer.log('NotificationService.getToken -> $_fcmToken (stub)',
        name: 'fcm');
    return _fcmToken;
  }

  /// Placeholder for a real foreground message handler.
  void onMessage(RemoteMessage message) {
    developer.log('FCM message received (stub): ${message.messageId}',
        name: 'fcm');
  }
}
