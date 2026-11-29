import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest, requireAdmin, requireAuth, signToken } from '../middlewares/auth';
import {
  getFlameTier,
  markStreakSafeForDate,
  updateQuestsProgress,
} from '../services/gamification.service';

export const apiRouter = Router();

// --- AUTH ---
const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  dailyWaterTargetMl: z.number().int().min(500).max(10000).optional(),
  dailyStepTarget: z.number().int().min(1000).max(100000).optional(),
  dailyActivityTargetKm: z.number().min(0.5).max(200).optional(),
  timezone: z.string().optional(),
});

apiRouter.post('/auth/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Data registrasi tidak valid.', errors: parsed.error.flatten() });
  }

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (exists) {
    return res.status(409).json({ message: 'Email sudah terdaftar.' });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      dailyWaterTargetMl: parsed.data.dailyWaterTargetMl ?? 2000,
      dailyStepTarget: parsed.data.dailyStepTarget ?? 8000,
      dailyActivityTargetKm: parsed.data.dailyActivityTargetKm ?? 3.0,
      timezone: parsed.data.timezone ?? 'Asia/Jakarta',
    },
  });

  const token = signToken({ userId: user.id, role: user.role });
  return res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      coins: user.coins,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      streakFreezeCount: user.streakFreezeCount,
      dailyWaterTargetMl: user.dailyWaterTargetMl,
      dailyStepTarget: user.dailyStepTarget,
      dailyActivityTargetKm: user.dailyActivityTargetKm,
      flame: getFlameTier(user.currentStreak),
    },
  });
});

apiRouter.post('/auth/login', async (req, res) => {
  const { email, password, adminOnly } = req.body as {
    email?: string;
    password?: string;
    adminOnly?: boolean;
  };

  if (!email || !password) {
    return res.status(400).json({ message: 'Email atau kata sandi salah.' });
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return res.status(401).json({ message: 'Email atau kata sandi salah.' });
  }

  if (user.accountStatus === 'suspended') {
    return res.status(403).json({
      message: 'Akun dinonaktifkan. Hubungi pengelola program.',
    });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: 'Email atau kata sandi salah.' });
  }

  // Jangan bocorkan keberadaan akun non-admin di login admin
  if (adminOnly && user.role !== 'admin') {
    return res.status(401).json({ message: 'Email atau kata sandi salah.' });
  }

  const token = signToken({ userId: user.id, role: user.role });
  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      coins: user.coins,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      streakFreezeCount: user.streakFreezeCount,
      dailyWaterTargetMl: user.dailyWaterTargetMl,
      dailyStepTarget: user.dailyStepTarget,
      dailyActivityTargetKm: user.dailyActivityTargetKm,
      flame: getFlameTier(user.currentStreak),
    },
  });
});

// --- HOME SUMMARY (Member) ---
apiRouter.get('/home', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const date = (req.query.date as string) || new Date().toISOString().slice(0, 10);

  const [user, wellnessLogs, questLogs, allQuests, tip, config] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.dailyWellnessLog.findMany({ where: { userId, logDate: date } }),
    prisma.userQuestLog.findMany({ where: { userId, questDate: date }, include: { quest: true } }),
    prisma.quest.findMany({ where: { isActive: true } }),
    prisma.dailyTip.findFirst({ where: { isActive: true, publishDate: { lte: date } }, orderBy: { publishDate: 'desc' } }),
    prisma.appConfig.upsert({ where: { id: 1 }, update: {}, create: {} }),
  ]);

  if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

  const totalWaterMl = wellnessLogs.reduce((acc, l) => acc + l.waterMl, 0);
  const totalSteps = wellnessLogs.reduce((acc, l) => acc + l.steps, 0);
  const stepSource = wellnessLogs.find((l) => l.steps > 0)?.stepSource ?? 'sensor';

  const quests = allQuests.map((q) => {
    const log = questLogs.find((ql) => ql.questId === q.id);
    const progress = log?.progressValue ?? 0;
    return {
      id: q.id,
      title: q.title,
      questType: q.questType,
      targetVal: q.targetVal,
      progressVal: progress,
      coinReward: q.coinReward,
      isCompleted: progress >= q.targetVal || Boolean(log?.isCompleted),
      coinsAwarded: Boolean(log?.coinsAwarded),
    };
  });

  return res.json({
    date,
    user: {
      id: user.id,
      name: user.name,
      coins: user.coins,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      streakFreezeCount: user.streakFreezeCount,
      maxFreezeStock: config.maxFreezeStock,
      streakFreezeCost: config.streakFreezeCost,
      dailyWaterTargetMl: user.dailyWaterTargetMl,
      dailyStepTarget: user.dailyStepTarget,
      dailyActivityTargetKm: user.dailyActivityTargetKm,
      flame: getFlameTier(user.currentStreak),
    },
    wellness: {
      waterMl: totalWaterMl,
      steps: totalSteps,
      stepSource,
    },
    quests,
    dailyTip: tip,
    config,
  });
});

// --- OFFLINE SYNC (IDEMPOTENT VIA client_uuid) ---
const syncSchema = z.object({
  wellnessLogs: z
    .array(
      z.object({
        clientUuid: z.string().min(8),
        logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        waterMl: z.number().int().min(0).max(10000),
        steps: z.number().int().min(0).max(200000).optional(),
        stepSource: z.string().optional(),
      })
    )
    .default([]),
  gpsActivities: z
    .array(
      z.object({
        clientUuid: z.string().min(8),
        activityType: z.enum(['walk', 'run', 'cycling']),
        title: z.string().min(1).max(120),
        startedAt: z.string(),
        endedAt: z.string(),
        durationSeconds: z.number().int().min(1),
        distanceMeters: z.number().min(0),
        caloriesBurned: z.number().int().min(0),
        routePolyline: z.array(
          z.object({
            lat: z.number(),
            lng: z.number(),
            ts: z.number().optional(),
          })
        ),
      })
    )
    .default([]),
});

apiRouter.post('/sync', requireAuth, async (req: AuthRequest, res) => {
  const parsed = syncSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Payload sinkronisasi tidak valid.', errors: parsed.error.flatten() });
  }

  const userId = req.auth!.userId;
  const config = await prisma.appConfig.upsert({ where: { id: 1 }, update: {}, create: {} });

  const syncedWellnessUuids: string[] = [];
  const syncedActivityUuids: string[] = [];
  const flaggedActivityUuids: string[] = [];
  let coinsAdded = 0;

  for (const item of parsed.data.wellnessLogs) {
    const existing = await prisma.dailyWellnessLog.findUnique({
      where: { clientUuid: item.clientUuid },
    });

    if (!existing) {
      await prisma.dailyWellnessLog.create({
        data: {
          userId,
          logDate: item.logDate,
          waterMl: item.waterMl,
          steps: item.steps ?? 0,
          stepSource: item.stepSource ?? 'sensor',
          clientUuid: item.clientUuid,
          syncStatus: 'synced',
        },
      });

      await updateQuestsProgress(userId, item.logDate, {
        waterMl: item.waterMl,
        steps: item.steps ?? 0,
      });

      // Cek ambang kelulusan streak dari konfigurasi
      const totalDayLogs = await prisma.dailyWellnessLog.findMany({
        where: { userId, logDate: item.logDate },
      });
      const dayWater = totalDayLogs.reduce((s, r) => s + r.waterMl, 0);
      const daySteps = totalDayLogs.reduce((s, r) => s + r.steps, 0);

      if (dayWater >= config.minStreakWaterMl || daySteps >= config.minStreakSteps) {
        await markStreakSafeForDate(userId, item.logDate);
      }
    }
    syncedWellnessUuids.push(item.clientUuid);
  }

  for (const act of parsed.data.gpsActivities) {
    const existing = await prisma.gpsActivity.findUnique({
      where: { clientUuid: act.clientUuid },
    });

    if (existing) {
      syncedActivityUuids.push(act.clientUuid);
      continue;
    }

    const hours = act.durationSeconds / 3600;
    const avgSpeedKmh = hours > 0 ? act.distanceMeters / 1000 / hours : 0;
    const maxAllowed =
      act.activityType === 'walk'
        ? config.maxWalkSpeedKmh
        : act.activityType === 'run'
        ? config.maxRunSpeedKmh
        : config.maxCyclingSpeedKmh;

    const isFlagged = avgSpeedKmh > maxAllowed;
    const flagReason = isFlagged
      ? `Rata-rata ${avgSpeedKmh.toFixed(1)} km/j untuk ${act.activityType}. Ambang ${maxAllowed} km/j.`
      : null;

    const rewardCoins = isFlagged ? 0 : Math.max(10, Math.round((act.distanceMeters / 1000) * 15));

    await prisma.gpsActivity.create({
      data: {
        userId,
        activityType: act.activityType,
        title: act.title,
        startedAt: new Date(act.startedAt),
        endedAt: new Date(act.endedAt),
        durationSeconds: act.durationSeconds,
        distanceMeters: act.distanceMeters,
        avgPaceOrSpeed: Number(avgSpeedKmh.toFixed(2)),
        caloriesBurned: act.caloriesBurned,
        routePolyline: act.routePolyline,
        moderationStatus: isFlagged ? 'flagged' : 'approved',
        flagReason,
        coinsEarned: rewardCoins,
        clientUuid: act.clientUuid,
        syncStatus: 'synced',
      },
    });

    if (!isFlagged) {
      await prisma.user.update({
        where: { id: userId },
        data: { coins: { increment: rewardCoins } },
      });
      coinsAdded += rewardCoins;

      // Tanggal mulai aktivitas dipakai untuk kelulusan streak jika melewati 00:00
      const startDateYmd = act.startedAt.slice(0, 10);
      await updateQuestsProgress(userId, startDateYmd, {
        gpsDistanceM: act.distanceMeters,
        gpsDurationS: act.durationSeconds,
      });

      if (
        act.distanceMeters >= config.minGpsDistanceM ||
        act.durationSeconds >= config.minGpsDurationS
      ) {
        await markStreakSafeForDate(userId, startDateYmd);
      }
    } else {
      flaggedActivityUuids.push(act.clientUuid);
    }

    syncedActivityUuids.push(act.clientUuid);
  }

  const freshUser = await prisma.user.findUnique({ where: { id: userId } });

  return res.json({
    syncedWellnessUuids,
    syncedActivityUuids,
    flaggedActivityUuids,
    coinsAdded,
    user: freshUser
      ? {
          coins: freshUser.coins,
          currentStreak: freshUser.currentStreak,
          longestStreak: freshUser.longestStreak,
          streakFreezeCount: freshUser.streakFreezeCount,
          flame: getFlameTier(freshUser.currentStreak),
        }
      : null,
  });
});

// --- CLAIM QUEST ---
apiRouter.post('/quests/:questId/claim', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const questId = req.params.questId;
  const date = (req.body?.date as string) || new Date().toISOString().slice(0, 10);

  const quest = await prisma.quest.findUnique({ where: { id: questId } });
  if (!quest) return res.status(404).json({ message: 'Misi tidak ditemukan.' });

  const log = await prisma.userQuestLog.findUnique({
    where: { userId_questId_questDate: { userId, questId, questDate: date } },
  });

  if (!log || log.progressValue < quest.targetVal) {
    return res.status(400).json({ message: 'Target misi belum terpenuhi.' });
  }

  if (log.coinsAwarded) {
    return res.status(400).json({ message: 'Koin misi ini sudah diklaim.' });
  }

  await prisma.$transaction([
    prisma.userQuestLog.update({
      where: { id: log.id },
      data: { isCompleted: true, coinsAwarded: true },
    }),
    prisma.user.update({
      where: { id: userId },
      data: { coins: { increment: quest.coinReward } },
    }),
  ]);

  const streakResult = await markStreakSafeForDate(userId, date);
  const updatedUser = await prisma.user.findUnique({ where: { id: userId } });

  return res.json({
    coinsAwarded: quest.coinReward,
    coins: updatedUser?.coins ?? 0,
    streak: streakResult,
  });
});

// --- BUY STREAK FREEZE ---
apiRouter.post('/freeze/buy', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const [user, config] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.appConfig.upsert({ where: { id: 1 }, update: {}, create: {} }),
  ]);

  if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

  if (user.streakFreezeCount >= config.maxFreezeStock) {
    return res.status(400).json({
      message: 'Stok Streak Freeze sudah maksimal.',
    });
  }

  if (user.coins < config.streakFreezeCost) {
    const kurang = config.streakFreezeCost - user.coins;
    return res.status(400).json({
      message: `Koin tidak mencukupi. Butuh ${kurang} koin lagi.`,
    });
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      coins: { decrement: config.streakFreezeCost },
      streakFreezeCount: { increment: 1 },
    },
  });

  return res.json({
    coins: updated.coins,
    streakFreezeCount: updated.streakFreezeCount,
    maxFreezeStock: config.maxFreezeStock,
  });
});

// --- SQUAD, FEED, KUDOS, COMMENT, NUDGE & LEADERBOARD ---
apiRouter.post('/squads', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const name = String(req.body?.name || '').trim();
  if (name.length < 2) {
    return res.status(400).json({ message: 'Nama squad minimal 2 karakter.' });
  }

  const inviteCode = `VELO-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
  const squad = await prisma.squad.create({
    data: {
      name,
      inviteCode,
      createdBy: userId,
      members: { create: { userId } },
    },
  });

  return res.status(201).json(squad);
});

apiRouter.post('/squads/join', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const code = String(req.body?.inviteCode || '').trim().toUpperCase();

  const squad = await prisma.squad.findUnique({ where: { inviteCode: code } });
  if (!squad) {
    return res.status(404).json({
      message: 'Kode tidak ditemukan. Cek lagi huruf O dan angka 0.',
    });
  }

  await prisma.squadMember.upsert({
    where: { squadId_userId: { squadId: squad.id, userId } },
    update: {},
    create: { squadId: squad.id, userId },
  });

  return res.json({ squad });
});

apiRouter.get('/squads/overview', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const today = new Date().toISOString().slice(0, 10);

  const membership = await prisma.squadMember.findFirst({
    where: { userId },
    include: {
      squad: {
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  coins: true,
                  currentStreak: true,
                  lastStreakEvalDate: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!membership) {
    return res.json({ squad: null, feed: [], leaderboard: [] });
  }

  const memberIds = membership.squad.members.map((m) => m.userId);

  const [feedActivities, nudgesToday] = await Promise.all([
    prisma.gpsActivity.findMany({
      where: {
        userId: { in: memberIds },
        moderationStatus: { not: 'rejected' },
      },
      orderBy: { startedAt: 'desc' },
      take: 25,
      include: {
        user: { select: { id: true, name: true, currentStreak: true } },
        interactions: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    }),
    prisma.nudge.findMany({
      where: { senderId: userId, nudgeDate: today },
    }),
  ]);

  const nudgedReceiverIds = new Set(nudgesToday.map((n) => n.receiverId));

  // Formula leaderboard sesuai asumsi desain: hari aktif (streak) * 10 + koin
  const leaderboard = [...membership.squad.members]
    .map((m) => ({
      userId: m.user.id,
      name: m.user.name,
      currentStreak: m.user.currentStreak,
      flame: getFlameTier(m.user.currentStreak),
      isSafeToday: m.user.lastStreakEvalDate === today,
      alreadyNudgedToday: nudgedReceiverIds.has(m.user.id),
      weeklyScore: m.user.currentStreak * 10 + m.user.coins,
    }))
    .sort((a, b) => b.weeklyScore - a.weeklyScore)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  return res.json({
    squad: {
      id: membership.squad.id,
      name: membership.squad.name,
      inviteCode: membership.squad.inviteCode,
      memberCount: membership.squad.members.length,
    },
    feed: feedActivities,
    leaderboard,
  });
});

apiRouter.post('/activities/:id/kudos', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const gpsActivityId = req.params.id;

  const existing = await prisma.activityInteraction.findFirst({
    where: { gpsActivityId, userId, type: 'kudos' },
  });

  if (existing) {
    await prisma.activityInteraction.delete({ where: { id: existing.id } });
    return res.json({ kudosActive: false });
  }

  await prisma.activityInteraction.create({
    data: { gpsActivityId, userId, type: 'kudos' },
  });
  return res.json({ kudosActive: true });
});

apiRouter.post('/activities/:id/comments', requireAuth, async (req: AuthRequest, res) => {
  const userId = req.auth!.userId;
  const gpsActivityId = req.params.id;
  const commentText = String(req.body?.commentText || '').trim();

  if (!commentText) {
    return res.status(400).json({ message: 'Komentar tidak boleh kosong.' });
  }

  const comment = await prisma.activityInteraction.create({
    data: { gpsActivityId, userId, type: 'comment', commentText },
    include: { user: { select: { id: true, name: true } } },
  });

  return res.status(201).json(comment);
});

apiRouter.post('/nudges/:receiverId', requireAuth, async (req: AuthRequest, res) => {
  const senderId = req.auth!.userId;
  const receiverId = req.params.receiverId;
  const today = new Date().toISOString().slice(0, 10);

  if (senderId === receiverId) {
    return res.status(400).json({ message: 'Tidak bisa mencolek diri sendiri.' });
  }

  const existing = await prisma.nudge.findUnique({
    where: { senderId_receiverId_nudgeDate: { senderId, receiverId, nudgeDate: today } },
  });

  if (existing) {
    return res.status(409).json({ message: 'Sudah dicolek hari ini.' });
  }

  await prisma.nudge.create({
    data: { senderId, receiverId, nudgeDate: today },
  });

  return res.status(201).json({ message: 'Colek terkirim.' });
});

// --- ADMIN ENDPOINTS ---
apiRouter.get('/admin/analytics', requireAuth, requireAdmin, async (_req, res) => {
  const [totalUsers, activeStreaks, activities, flaggedCount, recentLogs] = await Promise.all([
    prisma.user.count({ where: { role: 'member' } }),
    prisma.user.findMany({ where: { role: 'member' }, select: { currentStreak: true } }),
    prisma.gpsActivity.findMany({
      include: { user: { select: { id: true, name: true, email: true, accountStatus: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.gpsActivity.count({ where: { moderationStatus: 'flagged' } }),
    prisma.moderationLog.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
  ]);

  const avgStreak =
    activeStreaks.length > 0
      ? Number(
          (
            activeStreaks.reduce((sum, u) => sum + u.currentStreak, 0) / activeStreaks.length
          ).toFixed(1)
        )
      : 0;

  return res.json({
    kpis: {
      activeUsers7d: totalUsers,
      avgStreak,
      activitiesCount: activities.length,
      pendingReviewCount: flaggedCount,
    },
    activities,
    moderationLogs: recentLogs,
  });
});

apiRouter.patch('/admin/config', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const updated = await prisma.appConfig.upsert({
    where: { id: 1 },
    update: {
      streakFreezeCost: Number(req.body?.streakFreezeCost ?? 50),
      maxFreezeStock: Number(req.body?.maxFreezeStock ?? 3),
      minGpsDistanceM: Number(req.body?.minGpsDistanceM ?? 1000),
      minGpsDurationS: Number(req.body?.minGpsDurationS ?? 600),
      maxWalkSpeedKmh: Number(req.body?.maxWalkSpeedKmh ?? 12),
      maxRunSpeedKmh: Number(req.body?.maxRunSpeedKmh ?? 25),
      maxCyclingSpeedKmh: Number(req.body?.maxCyclingSpeedKmh ?? 55),
    },
    create: {},
  });

  return res.json(updated);
});

apiRouter.post('/admin/activities/:id/moderate', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const adminId = req.auth!.userId;
  const activityId = req.params.id;
  const { action, reason, revokeCoins } = req.body as {
    action: 'approve' | 'reject';
    reason: string;
    revokeCoins?: boolean;
  };

  if (!reason || reason.trim().length < 3) {
    return res.status(400).json({ message: 'Alasan moderasi wajib diisi.' });
  }

  const activity = await prisma.gpsActivity.findUnique({ where: { id: activityId } });
  if (!activity) return res.status(404).json({ message: 'Aktivitas tidak ditemukan.' });

  if (action === 'approve') {
    const coinsToGrant = Math.max(10, Math.round((activity.distanceMeters / 1000) * 15));
    await prisma.$transaction([
      prisma.gpsActivity.update({
        where: { id: activityId },
        data: {
          moderationStatus: 'approved',
          flagReason: null,
          coinsEarned: coinsToGrant,
        },
      }),
      prisma.user.update({
        where: { id: activity.userId },
        data: { coins: { increment: coinsToGrant } },
      }),
      prisma.moderationLog.create({
        data: {
          adminId,
          targetType: 'activity',
          targetId: activityId,
          action: 'approve',
          reason: reason.trim(),
        },
      }),
    ]);
  } else {
    const shouldRevoke = Boolean(revokeCoins) && activity.coinsEarned > 0;
    await prisma.$transaction([
      prisma.gpsActivity.update({
        where: { id: activityId },
        data: {
          moderationStatus: 'rejected',
          coinsEarned: 0,
        },
      }),
      ...(shouldRevoke
        ? [
            prisma.user.update({
              where: { id: activity.userId },
              data: { coins: { decrement: activity.coinsEarned } },
            }),
          ]
        : []),
      prisma.moderationLog.create({
        data: {
          adminId,
          targetType: 'activity',
          targetId: activityId,
          action: 'reject',
          reason: reason.trim(),
        },
      }),
    ]);
  }

  return res.json({ status: 'ok', action });
});

apiRouter.get('/admin/export/csv', requireAuth, requireAdmin, async (_req, res) => {
  const activities = await prisma.gpsActivity.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { startedAt: 'desc' },
  });

  const header = 'id,user_name,email,type,distance_km,duration_s,avg_speed_kmh,status,coins_earned,started_at';
  const rows = activities.map((a) =>
    [
      a.id,
      `"${a.user.name.replace(/"/g, '""')}"`,
      a.user.email,
      a.activityType,
      (a.distanceMeters / 1000).toFixed(2),
      a.durationSeconds,
      a.avgPaceOrSpeed,
      a.moderationStatus,
      a.coinsEarned,
      a.startedAt.toISOString(),
    ].join(',')
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="velo-laporan-aktivitas.csv"');
  return res.send([header, ...rows].join('\n'));
});