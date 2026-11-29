import 'dart:convert';
import '../core/network/api_client.dart';
import '../core/storage/token_storage.dart';

class AuthService {
  final ApiClient _apiClient;
  final TokenStorage _tokenStorage;

  AuthService({ApiClient? apiClient, TokenStorage? tokenStorage})
      : _apiClient = apiClient ?? ApiClient(tokenStorage: tokenStorage),
        _tokenStorage = tokenStorage ?? TokenStorage();

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final response = await _apiClient.post(
      '/api/auth/login',
      body: {
        'email': email.trim(),
        'password': password,
      },
      withAuth: false,
    );

    final decoded = jsonDecode(response.body);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      final token = decoded['token'] ?? decoded['data']?['token'];
      if (token is String && token.isNotEmpty) {
        await _tokenStorage.saveToken(token);
      }
      return decoded is Map<String, dynamic> ? decoded : {'data': decoded};
    } else {
      final message = decoded is Map<String, dynamic>
          ? (decoded['message'] ?? decoded['error'] ?? 'Login gagal')
          : 'Login gagal';
      throw Exception(message);
    }
  }

  Future<void> logout() async {
    await _tokenStorage.clearToken();
  }
}