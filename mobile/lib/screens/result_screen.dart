import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../core/api_client.dart';

class ResultScreen extends StatefulWidget {
  const ResultScreen({super.key, required this.dossierId});

  final String dossierId;

  @override
  State<ResultScreen> createState() => _ResultScreenState();
}

class _ResultScreenState extends State<ResultScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic>? _dossier;
  List<Map<String, dynamic>> _transactions = [];
  Map<String, dynamic>? _dernierMessage;
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _load();
    // Poll every 30s to auto-update when the agent validates or flags anomaly.
    _pollTimer = Timer.periodic(
      const Duration(seconds: 30),
      (_) => _load(silent: true),
    );
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }

  Future<void> _load({bool silent = false}) async {
    if (!silent) setState(() => _loading = true);
    try {
      final res =
          await ApiClient.instance.dio.get('/dossiers/${widget.dossierId}');
      final data = Map<String, dynamic>.from(res.data);
      _dossier = data['dossier'] == null
          ? null
          : Map<String, dynamic>.from(data['dossier']);
      _transactions = ((data['transactions'] as List?) ?? [])
          .map((e) => Map<String, dynamic>.from(e))
          .toList();
      _dernierMessage = data['dernier_message'] == null
          ? null
          : Map<String, dynamic>.from(data['dernier_message']);
      _error = null;

      final statut = _dossier?['statut']?.toString();
      if (statut == 'VALIDE' || statut == 'ANOMALIE') {
        _pollTimer?.cancel();
      }
    } on DioException catch (e) {
      _error = 'Erreur: ${e.message}';
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  List<Map<String, dynamic>> get _uncovered => _transactions
      .where((t) => t['statut']?.toString() == 'NON_COUVERTE')
      .toList();

  List<Map<String, dynamic>> get _cleared => _transactions
      .where((t) => t['statut']?.toString() != 'NON_COUVERTE')
      .toList();

  Widget _statutChip(String? statut) {
    Color color;
    switch (statut) {
      case 'VALIDE':
        color = Colors.green;
        break;
      case 'ANOMALIE':
        color = Colors.red;
        break;
      default:
        color = Colors.orange;
    }
    return Chip(
      label: Text(statut ?? 'EN_COURS'),
      backgroundColor: color.withOpacity(0.15),
    );
  }

  Widget _txnTile(Map<String, dynamic> t) {
    final pays = t['pays']?.toString() ?? '';
    final ville = t['ville']?.toString() ?? '';
    final montant = t['montant']?.toString() ?? '';
    final devise = t['devise']?.toString() ?? '';
    return ListTile(
      dense: true,
      leading: const Icon(Icons.check, color: Colors.green),
      title: Text('$pays / $ville'),
      trailing: Text('$montant $devise'),
    );
  }

  @override
  Widget build(BuildContext context) {
    final score = _dossier?['score_ia'];
    final statut = _dossier?['statut']?.toString();
    return Scaffold(
      appBar: AppBar(
        title: const Text('Resultat de l\'analyse'),
        actions: [
          IconButton(
            onPressed: () => _load(),
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(child: Text(_error!))
              : ListView(
                  padding: const EdgeInsets.all(12),
                  children: [
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Row(
                          mainAxisAlignment:
                              MainAxisAlignment.spaceBetween,
                          children: [
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Score IA',
                                    style: TextStyle(
                                        fontWeight: FontWeight.bold)),
                                const SizedBox(height: 4),
                                Text(
                                  score == null ? '-' : score.toString(),
                                  style: const TextStyle(fontSize: 26),
                                ),
                              ],
                            ),
                            _statutChip(statut),
                          ],
                        ),
                      ),
                    ),
                    if (_dernierMessage != null)
                      Card(
                        color: Theme.of(context)
                            .colorScheme
                            .secondaryContainer,
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('Message de l\'agent',
                                  style: TextStyle(
                                      fontWeight: FontWeight.bold)),
                              const SizedBox(height: 6),
                              Text(_dernierMessage!['contenu']?.toString() ??
                                  ''),
                              if (_dernierMessage!['sent_at'] != null)
                                Padding(
                                  padding: const EdgeInsets.only(top: 6),
                                  child: Text(
                                    _dernierMessage!['sent_at'].toString(),
                                    style: const TextStyle(fontSize: 11),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ),
                    const SizedBox(height: 8),
                    const Text('Transactions pre-apurees',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                    if (_cleared.isEmpty)
                      const Padding(
                        padding: EdgeInsets.all(8),
                        child: Text('Aucune pour le moment.'),
                      )
                    else
                      ..._cleared.map(_txnTile),
                    if (_uncovered.isNotEmpty) ...[
                      const SizedBox(height: 16),
                      const Text('Transactions non couvertes',
                          style: TextStyle(
                              fontWeight: FontWeight.bold, color: Colors.red)),
                      ..._uncovered.map((t) => ListTile(
                            dense: true,
                            leading: const Icon(Icons.warning,
                                color: Colors.red),
                            title: Text(
                                '${t['pays']} / ${t['ville']}'),
                            trailing:
                                Text('${t['montant']} ${t['devise']}'),
                          )),
                      Padding(
                        padding: const EdgeInsets.all(12),
                        child: FilledButton.icon(
                          onPressed: () => context.go('/upload'),
                          icon: const Icon(Icons.upload_file),
                          label: const Text(
                              'Soumettre des justificatifs complementaires'),
                        ),
                      ),
                    ],
                  ],
                ),
    );
  }
}
