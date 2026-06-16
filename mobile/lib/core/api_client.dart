import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Base URL for the FastAPI backend.
///
/// Use `http://localhost:8000` for iOS simulators / desktop / web.
/// For the Android emulator, the host machine is reachable at
/// `http://10.0.2.2:8000` instead — swap the value below if you run on
/// an Android emulator.
const String apiBaseUrl = 'http://localhost:8000';
// const String apiBaseUrl = 'http://10.0.2.2:8000'; // Android emulator

const String kAccessTokenKey = 'access_token';

class ApiClient {
  ApiClient._() {
    _dio = Dio(
      BaseOptions(
        baseUrl: apiBaseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 30),
      ),
    );
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _storage.read(key: kAccessTokenKey);
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
      ),
    );
  }

  static final ApiClient instance = ApiClient._();

  late final Dio _dio;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  Dio get dio => _dio;
  FlutterSecureStorage get storage => _storage;

  Future<void> saveToken(String token) =>
      _storage.write(key: kAccessTokenKey, value: token);

  Future<String?> readToken() => _storage.read(key: kAccessTokenKey);

  Future<void> clearToken() => _storage.delete(key: kAccessTokenKey);
}
