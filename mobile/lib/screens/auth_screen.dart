import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../core/api_client.dart';
import '../services/notification_service.dart';

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _cid = TextEditingController();
  final _nom = TextEditingController();
  final _prenom = TextEditingController();
  final _telephone = TextEditingController();
  final _code = TextEditingController();

  bool _otpSent = false;
  bool _loading = false;
  String? _error;

  Future<void> _requestOtp() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await ApiClient.instance.dio.post('/auth/request-otp', data: {
        'cid': _cid.text.trim(),
        'nom': _nom.text.trim(),
        'prenom': _prenom.text.trim(),
        'telephone': _telephone.text.trim(),
      });
      setState(() => _otpSent = true);
    } on DioException catch (e) {
      setState(() => _error = 'Echec envoi OTP: ${e.message}');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _verifyOtp() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final fcmToken = await NotificationService.instance.getToken();
      final res = await ApiClient.instance.dio.post('/auth/verify-otp', data: {
        'telephone': _telephone.text.trim(),
        'code': _code.text.trim(),
        'fcm_token': fcmToken,
      });
      final token = res.data['access_token'] as String;
      await ApiClient.instance.saveToken(token);
      if (mounted) context.go('/transactions');
    } on DioException catch (e) {
      setState(() => _error = 'OTP invalide: ${e.message}');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _cid.dispose();
    _nom.dispose();
    _prenom.dispose();
    _telephone.dispose();
    _code.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Connexion')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(
              controller: _cid,
              decoration: const InputDecoration(labelText: 'CID'),
            ),
            TextField(
              controller: _nom,
              decoration: const InputDecoration(labelText: 'Nom'),
            ),
            TextField(
              controller: _prenom,
              decoration: const InputDecoration(labelText: 'Prenom'),
            ),
            TextField(
              controller: _telephone,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Telephone'),
            ),
            if (_otpSent) ...[
              const SizedBox(height: 8),
              TextField(
                controller: _code,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: 'Code OTP (mock: 123456)',
                ),
              ),
            ],
            if (_error != null) ...[
              const SizedBox(height: 12),
              Text(_error!, style: const TextStyle(color: Colors.red)),
            ],
            const SizedBox(height: 20),
            if (_loading)
              const Center(child: CircularProgressIndicator())
            else
              FilledButton(
                onPressed: _otpSent ? _verifyOtp : _requestOtp,
                child: Text(_otpSent ? 'Verifier le code' : 'Recevoir le code'),
              ),
          ],
        ),
      ),
    );
  }
}
