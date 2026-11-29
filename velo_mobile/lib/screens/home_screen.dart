import 'dart:convert';
import 'package:flutter/material.dart';
import '../core/network/api_client.dart';
import '../services/auth_service.dart';
import 'login_screen.dart';
import 'activity_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final ApiClient _apiClient = ApiClient();
  final AuthService _authService = AuthService();

  final TextEditingController _waterInputController =
      TextEditingController(text: '250');
  final TextEditingController _stepsInputController =
      TextEditingController(text: '1000');

  bool _isInitialLoading = true;
  bool _isSyncing = false;
  String? _error;
  Map<String, dynamic>? _homeData;

  @override
  void initState() {
    super.initState();
    _loadHome(silent: false);
  }

  @override
  void dispose() {
    _waterInputController.dispose();
    _stepsInputController.dispose();
    super.dispose();
  }

  Future<void> _loadHome({bool silent = true}) async {
    final showFullSpinner = !silent || _homeData == null;
    if (showFullSpinner) {
      setState(() {
        _isInitialLoading = true;
        _error = null;
      });
    }

    try {
      final res = await _apiClient.get('/api/home');
      final decoded = jsonDecode(res.body);
      if (res.statusCode >= 200 &&
          res.statusCode < 300 &&
          decoded is Map<String, dynamic>) {
        if (!mounted) return;
        setState(() {
          _homeData = decoded;
          _error = null;
          _isInitialLoading = false;
        });
      } else {
        final msg = decoded is Map<String, dynamic>
            ? (decoded['message']?.toString() ?? 'Gagal memuat beranda')
            : 'Gagal memuat beranda';
        throw Exception(msg);
      }
    } catch (e) {
      if (!mounted) return;
      final errText = e.toString().replaceFirst('Exception: ', '');
      if (_homeData == null) {
        setState(() {
          _error = errText;
          _isInitialLoading = false;
        });
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Sinkronisasi tampilan gagal: $errText')),
        );
      }
    }
  }

  String _todayString() {
    final now = DateTime.now();
    final y = now.year.toString().padLeft(4, '0');
    final m = now.month.toString().padLeft(2, '0');
    final d = now.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  int _toInt(dynamic value, {int fallback = 0}) {
    if (value is int) return value;
    if (value is num) return value.toInt();
    if (value is String) return int.tryParse(value) ?? fallback;
    return fallback;
  }

  void _applyOptimisticWellness({int addWaterMl = 0, int addSteps = 0}) {
    if (_homeData == null) return;
    final currentWellness =
        Map<String, dynamic>.from((_homeData!['wellness'] as Map?) ?? {});
    final nextWater = _toInt(currentWellness['waterMl']) + addWaterMl;
    final nextSteps = _toInt(currentWellness['steps']) + addSteps;

    currentWellness['waterMl'] = nextWater;
    currentWellness['steps'] = nextSteps;

    final updatedQuests = ((_homeData!['quests'] as List?) ?? []).map((item) {
      final q = Map<String, dynamic>.from((item as Map?) ?? {});
      final qType = q['questType']?.toString() ?? '';
      final targetVal = _toInt(q['targetVal']);
      int progress = _toInt(q['progressVal']);

      if (qType == 'water' && addWaterMl > 0) {
        progress += addWaterMl;
      } else if (qType == 'steps' && addSteps > 0) {
        progress += addSteps;
      }

      q['progressVal'] = progress;
      if (targetVal > 0 && progress >= targetVal) {
        q['isCompleted'] = true;
      }
      return q;
    }).toList();

    setState(() {
      _homeData = {
        ..._homeData!,
        'wellness': currentWellness,
        'quests': updatedQuests,
      };
    });
  }

  Future<void> _addWellness({int addWaterMl = 0, int addSteps = 0}) async {
    if (addWaterMl <= 0 && addSteps <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Masukkan angka lebih dari 0.')),
      );
      return;
    }
    if (_isSyncing) return;

    final previousData =
        _homeData != null ? jsonDecode(jsonEncode(_homeData)) : null;

    _applyOptimisticWellness(addWaterMl: addWaterMl, addSteps: addSteps);
    setState(() => _isSyncing = true);

    try {
      final clientUuid = 'wl-${DateTime.now().microsecondsSinceEpoch}';
      final res = await _apiClient.post(
        '/api/sync',
        body: {
          'wellnessLogs': [
            {
              'clientUuid': clientUuid,
              'logDate': _todayString(),
              'waterMl': addWaterMl,
              'steps': addSteps,
              'stepSource': 'manual_input',
            }
          ],
          'gpsActivities': [],
        },
      );
      if (res.statusCode < 200 || res.statusCode >= 300) {
        final decoded = jsonDecode(res.body);
        throw Exception(
          decoded is Map<String, dynamic>
              ? (decoded['message']?.toString() ?? 'Gagal menyimpan log')
              : 'Gagal menyimpan log',
        );
      }
      await _loadHome(silent: true);
    } catch (e) {
      if (!mounted) return;
      if (previousData is Map<String, dynamic>) {
        setState(() => _homeData = previousData);
      }
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) setState(() => _isSyncing = false);
    }
  }

  Future<void> _buyFreeze() async {
    if (_isSyncing) return;
    setState(() => _isSyncing = true);
    try {
      final res = await _apiClient.post('/api/freeze/buy');
      final decoded = jsonDecode(res.body);
      if (res.statusCode < 200 || res.statusCode >= 300) {
        throw Exception(
          decoded is Map<String, dynamic>
              ? (decoded['message']?.toString() ?? 'Gagal membeli Streak Freeze')
              : 'Gagal membeli Streak Freeze',
        );
      }
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Streak Freeze berhasil dibeli.')),
      );
      await _loadHome(silent: true);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) setState(() => _isSyncing = false);
    }
  }

  Future<void> _claimQuest(dynamic questId) async {
    if (_isSyncing) return;
    setState(() => _isSyncing = true);
    try {
      final res = await _apiClient.post('/api/quests/$questId/claim');
      final decoded = jsonDecode(res.body);
      if (res.statusCode < 200 || res.statusCode >= 300) {
        throw Exception(
          decoded is Map<String, dynamic>
              ? (decoded['message']?.toString() ?? 'Gagal klaim misi')
              : 'Gagal klaim misi',
        );
      }
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Hadiah misi berhasil diklaim.')),
      );
      await _loadHome(silent: true);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) setState(() => _isSyncing = false);
    }
  }

  Future<void> _logout() async {
    await _authService.logout();
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = (_homeData?['user'] as Map<String, dynamic>?) ?? {};
    final wellness = (_homeData?['wellness'] as Map<String, dynamic>?) ?? {};
    final quests = (_homeData?['quests'] as List<dynamic>?) ?? [];
    final dailyTip = _homeData?['dailyTip'] as Map<String, dynamic>?;

    final name = user['name']?.toString() ?? 'Pengguna';
    final coins = _toInt(user['coins']);
    final streak = _toInt(user['currentStreak']);
    final flame = user['flame']?.toString() ?? '-';
    final freezeCount = _toInt(user['streakFreezeCount']);
    final maxFreeze = _toInt(user['maxFreezeStock'], fallback: 3);
    final freezeCost = _toInt(user['streakFreezeCost'], fallback: 50);

    final waterMl = _toInt(wellness['waterMl']);
    final waterTarget = _toInt(user['dailyWaterTargetMl'], fallback: 2000);
    final steps = _toInt(wellness['steps']);
    final stepTarget = _toInt(user['dailyStepTarget'], fallback: 8000);

    return Scaffold(
      appBar: AppBar(
        title: Text('Velo — $name'),
        actions: [
          if (_isSyncing)
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 12),
              child: Center(
                child: SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2),
                ),
              ),
            ),
            IconButton(
  onPressed: () async {
    await Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const ActivityScreen()),
    );
    if (mounted) {
      await _loadHome(silent: true);
    }
  },
  icon: const Icon(Icons.route),
  tooltip: 'Aktivitas GPS & Sync',
),
          IconButton(
            onPressed: () => _loadHome(silent: false),
            icon: const Icon(Icons.refresh),
            tooltip: 'Muat ulang',
          ),
          IconButton(
            onPressed: _logout,
            icon: const Icon(Icons.logout),
            tooltip: 'Keluar',
          ),
        ],
      ),
      body: _isInitialLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(_error!, textAlign: TextAlign.center),
                        const SizedBox(height: 12),
                        ElevatedButton(
                          onPressed: () => _loadHome(silent: false),
                          child: const Text('Coba Lagi'),
                        ),
                      ],
                    ),
                  ),
                )
              : RefreshIndicator(
                  onRefresh: () => _loadHome(silent: true),
                  child: ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Streak: $streak hari ($flame)',
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              const SizedBox(height: 6),
                              Text(
                                'Koin: $coins | Streak Freeze: $freezeCount / $maxFreeze',
                              ),
                              const SizedBox(height: 10),
                              ElevatedButton(
                                onPressed: (_isSyncing || freezeCount >= maxFreeze)
                                    ? null
                                    : _buyFreeze,
                                child: Text(
                                  'Beli Streak Freeze ($freezeCost koin)',
                                ),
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
                                'Wellness Hari Ini (${_homeData?['date'] ?? _todayString()})',
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              const SizedBox(height: 8),
                              Text('Air: $waterMl / $waterTarget ml'),
                              Text('Langkah: $steps / $stepTarget langkah'),
                              const SizedBox(height: 12),
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: [
                                  OutlinedButton(
                                    onPressed: () =>
                                        _addWellness(addWaterMl: 250),
                                    child: const Text('+250 ml Air'),
                                  ),
                                  OutlinedButton(
                                    onPressed: () =>
                                        _addWellness(addSteps: 1000),
                                    child: const Text('+1.000 Langkah'),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              Row(
                                children: [
                                  Expanded(
                                    child: TextField(
                                      controller: _waterInputController,
                                      keyboardType: TextInputType.number,
                                      decoration: const InputDecoration(
                                        labelText: 'Tambah Air (ml)',
                                        border: OutlineInputBorder(),
                                        isDense: true,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  ElevatedButton(
                                    onPressed: () {
                                      final ml = int.tryParse(
                                              _waterInputController.text.trim()) ??
                                          0;
                                      _addWellness(addWaterMl: ml);
                                    },
                                    child: const Text('Catat Air'),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Row(
                                children: [
                                  Expanded(
                                    child: TextField(
                                      controller: _stepsInputController,
                                      keyboardType: TextInputType.number,
                                      decoration: const InputDecoration(
                                        labelText: 'Tambah Langkah',
                                        border: OutlineInputBorder(),
                                        isDense: true,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  ElevatedButton(
                                    onPressed: () {
                                      final st = int.tryParse(
                                              _stepsInputController.text.trim()) ??
                                          0;
                                      _addWellness(addSteps: st);
                                    },
                                    child: const Text('Catat Langkah'),
                                  ),
                                ],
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
                                'Misi Harian',
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              const SizedBox(height: 8),
                              if (quests.isEmpty)
                                const Text('Belum ada misi aktif.')
                              else
                                ...quests.map((q) {
                                  final map = (q as Map?)
                                          ?.cast<String, dynamic>() ??
                                      <String, dynamic>{};
                                  final completed = map['isCompleted'] == true;
                                  final claimed = map['coinsAwarded'] == true;
                                  return ListTile(
                                    contentPadding: EdgeInsets.zero,
                                    title: Text(
                                      map['title']?.toString() ?? 'Misi',
                                    ),
                                    subtitle: Text(
                                      'Progres: ${_toInt(map['progressVal'])} / ${_toInt(map['targetVal'])} • +${_toInt(map['coinReward'])} koin',
                                    ),
                                    trailing: ElevatedButton(
                                      onPressed:
                                          (!_isSyncing && completed && !claimed)
                                              ? () => _claimQuest(map['id'])
                                              : null,
                                      child: Text(
                                        claimed ? 'Diklaim' : 'Klaim',
                                      ),
                                    ),
                                  );
                                }),
                            ],
                          ),
                        ),
                      ),
                      if (dailyTip != null) ...[
                        const SizedBox(height: 12),
                        Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Daily Tip: ${dailyTip['title']?.toString() ?? ''}',
                                  style:
                                      Theme.of(context).textTheme.titleMedium,
                                ),
                                const SizedBox(height: 6),
                                Text(dailyTip['content']?.toString() ?? ''),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
    );
  }
}