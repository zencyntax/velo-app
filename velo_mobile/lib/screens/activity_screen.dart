import 'package:flutter/material.dart';
import '../services/sync_service.dart';

class ActivityScreen extends StatefulWidget {
  const ActivityScreen({super.key});

  @override
  State<ActivityScreen> createState() => _ActivityScreenState();
}

class _ActivityScreenState extends State<ActivityScreen> {
  final _syncService = SyncService();

  final _titleController = TextEditingController(text: 'Sesi Latihan Velo');
  final _distanceKmController = TextEditingController(text: '3.5');
  final _durationMinController = TextEditingController(text: '25');
  final _caloriesController = TextEditingController(text: '210');

  var _activityType = 'cycling';
  var _polyline = [];
  var _pendingCount = 0;
  var _isBusy = false;

  @override
  void initState() {
    super.initState();
    _generateSamplePolyline();
    _refreshQueueCount();
  }

  @override
  void dispose() {
    _titleController.dispose();
    _distanceKmController.dispose();
    _durationMinController.dispose();
    _caloriesController.dispose();
    super.dispose();
  }

  void _generateSamplePolyline() {
    final nowMs = DateTime.now().millisecondsSinceEpoch;
    final basePoints = [
      (-0.9006, 100.3514),
      (-0.9022, 100.3531),
      (-0.9041, 100.3548),
      (-0.9058, 100.3562),
    ];
    final points = [];
    for (var i = 0; i < basePoints.length; i++) {
      points.add({
        'lat': basePoints[i].$1,
        'lng': basePoints[i].$2,
        'ts': nowMs + (i * 15000),
      });
    }
    setState(() {
      _polyline = points;
    });
  }

  Future<void> _refreshQueueCount() async {
    final items = await _syncService.getQueuedGpsActivities();
    if (!mounted) return;
    setState(() => _pendingCount = items.length);
  }

  Map<String, dynamic>? _buildPayload() {
    final title = _titleController.text.trim();
    final distanceKm = double.tryParse(_distanceKmController.text.trim()) ?? 0;
    final durationMin = int.tryParse(_durationMinController.text.trim()) ?? 0;
    final calories = int.tryParse(_caloriesController.text.trim()) ?? 0;

    if (title.isEmpty || distanceKm <= 0 || durationMin <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Isi judul, jarak (> 0 km), dan durasi (> 0 menit).'),
        ),
      );
      return null;
    }

    final now = DateTime.now().toUtc();
    final durationSec = durationMin * 60;
    final startedAt = now.subtract(Duration(seconds: durationSec));

    return {
      'clientUuid': 'gps-${now.microsecondsSinceEpoch}',
      'activityType': _activityType,
      'title': title,
      'startedAt': startedAt.toIso8601String(),
      'endedAt': now.toIso8601String(),
      'durationSeconds': durationSec,
      'distanceMeters': (distanceKm * 1000).roundToDouble(),
      'caloriesBurned': calories < 0 ? 0 : calories,
      'routePolyline': _polyline,
    };
  }

  Future<void> _saveOfflineOnly() async {
    final payload = _buildPayload();
    if (payload == null || _isBusy) return;

    setState(() => _isBusy = true);
    try {
      final count = await _syncService.enqueueGpsActivity(payload);
      if (!mounted) return;
      setState(() => _pendingCount = count);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Tersimpan di antrean offline ($count aktivitas).'),
        ),
      );
    } finally {
      if (mounted) setState(() => _isBusy = false);
    }
  }

  Future<void> _saveAndSyncNow() async {
    final payload = _buildPayload();
    if (payload == null || _isBusy) return;

    setState(() => _isBusy = true);
    try {
      await _syncService.enqueueGpsActivity(payload);
      await _refreshQueueCount();
      final synced = await _syncService.flushQueue();
      await _refreshQueueCount();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Berhasil sinkronisasi $synced aktivitas GPS ke server.'),
        ),
      );
    } catch (e) {
      await _refreshQueueCount();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Masuk antrean offline (belum terkirim): ${e.toString().replaceFirst('Exception: ', '')}',
          ),
        ),
      );
    } finally {
      if (mounted) setState(() => _isBusy = false);
    }
  }

  Future<void> _syncPendingOnly() async {
    if (_isBusy) return;
    setState(() => _isBusy = true);
    try {
      final synced = await _syncService.flushQueue();
      await _refreshQueueCount();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Sinkronisasi selesai ($synced aktivitas).')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) setState(() => _isBusy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Aktivitas GPS & Sync'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Status Antrean Offline: $_pendingCount aktivitas',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 10),
                  ElevatedButton(
                    onPressed: (_isBusy || _pendingCount == 0)
                        ? null
                        : _syncPendingOnly,
                    child: const Text('Sinkronkan Antrean Sekarang'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Catat Aktivitas GPS',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: _activityType,
                    decoration: const InputDecoration(
                      labelText: 'Tipe Aktivitas',
                      border: OutlineInputBorder(),
                    ),
                    items: const [
                      DropdownMenuItem(value: 'cycling', child: Text('Cycling')),
                      DropdownMenuItem(value: 'run', child: Text('Run')),
                      DropdownMenuItem(value: 'walk', child: Text('Walk')),
                    ],
                    onChanged: (val) {
                      if (val != null) setState(() => _activityType = val);
                    },
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _titleController,
                    decoration: const InputDecoration(
                      labelText: 'Judul Aktivitas',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _distanceKmController,
                          keyboardType: const TextInputType.numberWithOptions(
                              decimal: true),
                          decoration: const InputDecoration(
                            labelText: 'Jarak (km)',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: TextField(
                          controller: _durationMinController,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(
                            labelText: 'Durasi (menit)',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _caloriesController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Kalori Terbakar (kcal)',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          'Titik Rute GPS: ${_polyline.length} titik',
                        ),
                      ),
                      OutlinedButton(
                        onPressed: _generateSamplePolyline,
                        child: const Text('Acak Rute Contoh'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      OutlinedButton(
                        onPressed: _isBusy ? null : _saveOfflineOnly,
                        child: const Text('Simpan Offline'),
                      ),
                      ElevatedButton(
                        onPressed: _isBusy ? null : _saveAndSyncNow,
                        child: const Text('Simpan & Sync'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}