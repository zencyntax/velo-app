import 'dart:convert';
import 'package:http/http.dart' as http;
import '../../config/app_config.dart';
import '../storage/token_storage.dart';

class ApiClient {
  final TokenStorage _tokenStorage;

  ApiClient({TokenStorage? tokenStorage})
      : _tokenStorage = tokenStorage ?? TokenStorage();

  Future<Map<String, String>> _buildHeaders({bool withAuth = true}) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
    };
    if (withAuth) {
      final token = await _tokenStorage.getToken();
      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }
    return headers;
  }

  Future<http.Response> get(String path, {bool withAuth = true}) async {
    final uri = Uri.parse('${AppConfig.baseUrl}$path');
    final headers = await _buildHeaders(withAuth: withAuth);
    return http.get(uri, headers: headers);
  }

  Future<http.Response> post(
    String path, {
    Map<String, dynamic>? body,
    bool withAuth = true,
  }) async {
    final uri = Uri.parse('${AppConfig.baseUrl}$path');
    final headers = await _buildHeaders(withAuth: withAuth);
    return http.post(
      uri,
      headers: headers,
      body: body != null ? jsonEncode(body) : null,
    );
  }
}