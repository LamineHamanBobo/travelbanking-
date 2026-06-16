import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../core/api_client.dart';

class TransactionsScreen extends StatefulWidget {
  const TransactionsScreen({super.key});

  @override
  State<TransactionsScreen> createState() => _TransactionsScreenState();
}

class _TransactionsScreenState extends State<TransactionsScreen> {
  bool _loading = true;
  String? _error;
  List<Map<String, dynamic>> _txns = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res =
          await ApiClient.instance.dio.get('/transactions/a-apurer');
      final data = (res.data as List).cast<dynamic>();
      _txns = data.map((e) => Map<String, dynamic>.from(e)).toList();
    } on DioException catch (e) {
      _error = 'Erreur chargement: ${e.message}';
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  /// The J+37 deadline is unique and GLOBAL per client. It is the same for
  /// every transaction, so we derive a single counter from the list.
  int? get _joursRestants {
    if (_txns.isEmpty) return null;
    return (_txns.first['jours_restants'] as num?)?.toInt();
  }

  String? get _deadline {
    if (_txns.isEmpty) return null;
    return _txns.first['deadline_j37']?.toString();
  }

  Widget _counterCard() {
    final jr = _joursRestants;
    if (jr == null) return const SizedBox.shrink();
    final jx = 37 - jr; // global progress on the J+37 timeline
    return Card(
      color: Theme.of(context).colorScheme.primaryContainer,
      margin: const EdgeInsets.all(12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Delai global d\'apurement',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            const SizedBox(height: 8),
            Text('J+$jx/37', style: const TextStyle(fontSize: 28)),
            const SizedBox(height: 4),
            Text('$jr jour(s) restant(s)'),
            if (_deadline != null) Text('Echeance: ${_deadline!}'),
          ],
        ),
      ),
    );
  }

  Widget _txnTile(Map<String, dynamic> t) {
    final pays = t['pays']?.toString() ?? '';
    final ville = t['ville']?.toString() ?? '';
    final date = t['date_transaction']?.toString() ?? '';
    final montant = t['montant']?.toString() ?? '';
    final devise = t['devise']?.toString() ?? '';
    return ListTile(
      leading: const Icon(Icons.receipt_long),
      title: Text('$pays / $ville'),
      subtitle: Text(date),
      trailing: Text('$montant $devise',
          style: const TextStyle(fontWeight: FontWeight.bold)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Transactions a apurer')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(child: Text(_error!))
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView(
                    children: [
                      _counterCard(),
                      const Divider(),
                      if (_txns.isEmpty)
                        const Padding(
                          padding: EdgeInsets.all(24),
                          child: Center(child: Text('Aucune transaction.')),
                        )
                      else
                        ..._txns.map(_txnTile),
                    ],
                  ),
                ),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(12),
        child: FilledButton.icon(
          onPressed: () => context.go('/upload'),
          icon: const Icon(Icons.upload_file),
          label: const Text('Soumettre mes justificatifs'),
        ),
      ),
    );
  }
}
