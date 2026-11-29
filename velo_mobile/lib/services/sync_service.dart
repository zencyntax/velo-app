import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../core/network/api_client.dart';

class SyncService {
  static const String _queueKey = 'velo_offline_queue_v1';
  final ApiClient _apiClient;

  SyncService({ApiClient? apiClient}) : _apiClient = apiClient ?? ApiClient();

  Future<List<Map<String, dynamic>>> getQueuedGpsActivities() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_queueKey);
    if (raw == null || raw.isEmpty) return [];
    final decoded = jsonDecode(raw);
    if (decoded is! List) return [];

    return decoded
        .whereType<Map<String, dynamic>>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
  }

  Future<void> _saveQueue(List<Map<String, dynamic>> items) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_queueKey, jsonEncode(items));
  }

  Future<int> enqueueGpsActivity(Map<String, dynamic> activity) async {
    final queue = await getQueuedGpsActivities();
    queue.add(activity);
    await _saveQueue(queue);
    return queue.length;
  }

  /// Mengirim antrean GPS ke POST /api/sync.
  /// Mengembalikan jumlah item yang berhasil disinkronkan.
  Future<int> flushQueue() async {
    final queue = await getQueuedGpsActivities();
    if (queue.isEmpty) return 0;

    final res = await _apiClient.post(
      '/api/sync',
      body: {
        'wellnessLogs': [],
        'gpsActivities': queue,
      },
    );

    if (res.statusCode >= 200 && res.statusCode < 300) {
      final syncedCount = queue.length;
      await _saveQueue([]);
      return syncedCount;
    }

    final decoded = jsonDecode(res.body);
    final message = decoded is Map<String, dynamic>
        ? (decoded['message']?.toString() ?? 'Sinkronisasi gagal')
        : 'Sinkronisasi gagal';
    throw Exception(message);
  }
}