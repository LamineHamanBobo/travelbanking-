import 'package:go_router/go_router.dart';

import '../screens/auth_screen.dart';
import '../screens/transactions_screen.dart';
import '../screens/upload_screen.dart';
import '../screens/result_screen.dart';

final GoRouter appRouter = GoRouter(
  initialLocation: '/auth',
  routes: [
    GoRoute(
      path: '/auth',
      builder: (context, state) => const AuthScreen(),
    ),
    GoRoute(
      path: '/transactions',
      builder: (context, state) => const TransactionsScreen(),
    ),
    GoRoute(
      path: '/upload',
      builder: (context, state) => const UploadScreen(),
    ),
    GoRoute(
      path: '/result/:dossierId',
      builder: (context, state) => ResultScreen(
        dossierId: state.pathParameters['dossierId']!,
      ),
    ),
  ],
);
