import 'package:flutter/material.dart';
import 'package:hive_flutter/hive_flutter.dart';

import 'core/router.dart';
import 'services/notification_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Hive.initFlutter();
  await Hive.openBox('app');
  await NotificationService.instance.init();
  runApp(const TravelBankingApp());
}

class TravelBankingApp extends StatelessWidget {
  const TravelBankingApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'TravelBanking',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0A6CFF)),
        useMaterial3: true,
      ),
      routerConfig: appRouter,
    );
  }
}
