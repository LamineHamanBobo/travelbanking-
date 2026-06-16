import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';

import '../core/api_client.dart';

const List<String> kDocTypes = [
  'passeport',
  'billet_avion',
  'visa',
  'tampon_immigration',
  'certificat_scolarite',
  'ordre_mission',
];

class UploadScreen extends StatefulWidget {
  const UploadScreen({super.key});

  @override
  State<UploadScreen> createState() => _UploadScreenState();
}

class _UploadScreenState extends State<UploadScreen> {
  final ImagePicker _picker = ImagePicker();
  final Map<String, XFile> _picked = {};
  bool _uploading = false;
  String? _error;

  Future<void> _pick(String docType) async {
    final file = await _picker.pickImage(source: ImageSource.gallery);
    if (file != null) {
      setState(() => _picked[docType] = file);
    }
  }

  Future<void> _submit() async {
    if (_picked.isEmpty) {
      setState(() => _error = 'Selectionnez au moins un document.');
      return;
    }
    setState(() {
      _uploading = true;
      _error = null;
    });
    try {
      final formMap = <String, dynamic>{};
      for (final entry in _picked.entries) {
        formMap[entry.key] = await MultipartFile.fromFile(
          entry.value.path,
          filename: entry.value.name,
        );
      }
      final formData = FormData.fromMap(formMap);
      final res = await ApiClient.instance.dio
          .post('/dossiers/upload', data: formData);
      final dossierId = res.data['dossier_id'].toString();
      if (mounted) context.go('/result/$dossierId');
    } on DioException catch (e) {
      setState(() {
        _uploading = false;
        _error = 'Echec upload: ${e.message}';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_uploading) {
      return const Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              CircularProgressIndicator(),
              SizedBox(height: 16),
              Text('Analyse IA en cours...'),
            ],
          ),
        ),
      );
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Justificatifs')),
      body: ListView(
        padding: const EdgeInsets.all(12),
        children: [
          if (_error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(_error!, style: const TextStyle(color: Colors.red)),
            ),
          ...kDocTypes.map((docType) {
            final picked = _picked[docType];
            return Card(
              child: ListTile(
                leading: Icon(
                  picked != null ? Icons.check_circle : Icons.image_outlined,
                  color: picked != null ? Colors.green : null,
                ),
                title: Text(docType),
                subtitle: picked != null ? Text(picked.name) : null,
                trailing: TextButton(
                  onPressed: () => _pick(docType),
                  child: Text(picked != null ? 'Changer' : 'Choisir'),
                ),
              ),
            );
          }),
        ],
      ),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(12),
        child: FilledButton(
          onPressed: _submit,
          child: const Text('Soumettre pour analyse'),
        ),
      ),
    );
  }
}
