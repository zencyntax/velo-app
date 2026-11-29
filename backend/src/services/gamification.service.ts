import { prisma } from '../lib/prisma';

export function getFlameTier(streakDays: number) {
  if (streakDays < 3) {
    return { tier: 0, name: 'Abu', haloCount: 0, nextMilestone: 3 };
  }
  if (streakDays < 10) {
    return { tier: 1, name: 'Bara', haloCount: 0, nextMilestone: 10 };
  }
  if (streakDays < 30) {
    return { tier: 2, name: 'Nyala', haloCount: 0, nextMilestone: 30 };
  }
  if (streakDays < 50) {
    return { tier: 3, name: 'Kobaran', haloCount: 0, nextMilestone: 50 };
  }
  if (streakDays < 100) {
    return { tier: 4, name: 'Putih-Panas', haloCount: 0, nextMilestone: 100 };
  }

  // >= 100 hari: Tier 5 di 100, lalu +1 tier setiap kelipatan 50 hari (150, 200, 250, dst.)
  const extraSteps = Math.floor((streakDays - 100) / 50);
  const tier = 5 + extraSteps;
  const haloCount = Math.min(3, extraSteps);
  const nextMilestone = 100 + (extraSteps + 1) * 50;

  return {
    tier,
    name: haloCount > 0 ? `Api Biru + Halo ${'I'.repeat(haloCount)}` : 'Api Biru',
    haloCount,
    nextMilestone,
  };
}

function diffDaysYmd(prevYmd: string, currYmd: string): number {
  const prev = new Date(`${prevYmd}T00:00:00Z`).getTime();
  const curr = new Date(`${currYmd}T00:00:00Z`).getTime();
  return Math.round((curr - prev) / (1000 * 60 * 60 * 24));
}

/**
 * Mengevaluasi apakah aktivitas/log pada targetDate meluluskan streak hari tersebut.
 * Jika ada jeda 1 hari dan pengguna punya Streak Freeze, otomatis terpakai.
 */
export async function markStreakSafeForDate(userId: string, targetDate: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  if (user.lastStreakEvalDate === targetDate) {
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      freezeUsed: false,
      streakReset: false,
      flame: getFlameTier(user.currentStreak),
    };
  }

  let newStreak = user.currentStreak;
  let newFreeze = user.streakFreezeCount;
  let freezeUsed = false;
  let streakReset = false;

  if (!user.lastStreakEvalDate) {
    newStreak = 1;
  } else {
    const gap = diffDaysYmd(user.lastStreakEvalDate, targetDate);
    if (gap === 1) {
      newStreak = user.currentStreak + 1;
    } else if (gap === 2 && user.streakFreezeCount > 0 && user.currentStreak > 0) {
      // Terlewat tepat 1 hari -> pakai 1 Streak Freeze, streak tetap aman lalu bertambah +1 di hari target
      newFreeze = user.streakFreezeCount - 1;
      newStreak = user.currentStreak + 1;
      freezeUsed = true;
    } else if (gap > 1) {
      // Streak hangus, mulai baru dari 1 hari aman hari ini
      newStreak = 1;
      streakReset = user.currentStreak > 0;
    }
  }

  const newLongest = Math.max(user.longestStreak, newStreak);

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      currentStreak: newStreak,
      longestStreak: newLongest,
      streakFreezeCount: newFreeze,
      lastStreakEvalDate: targetDate,
    },
  });

  return {
    currentStreak: updated.currentStreak,
    longestStreak: updated.longestStreak,
    streakFreezeCount: updated.streakFreezeCount,
    freezeUsed,
    streakReset,
    flame: getFlameTier(updated.currentStreak),
  };
}

/**
 * Memperbarui progres misi harian aktif pada tanggal tertentu.
 */
export async function updateQuestsProgress(
  userId: string,
  dateYmd: string,
  metrics: { waterMl?: number; steps?: number; gpsDistanceM?: number; gpsDurationS?: number }
) {
  const activeQuests = await prisma.quest.findMany({ where: { isActive: true } });

  for (const quest of activeQuests) {
    let delta = 0;
    if (quest.questType === 'water' && metrics.waterMl) delta = metrics.waterMl;
    if (quest.questType === 'steps' && metrics.steps) delta = metrics.steps;
    if (quest.questType === 'gps_distance' && metrics.gpsDistanceM) delta = metrics.gpsDistanceM;
    if (quest.questType === 'gps_duration' && metrics.gpsDurationS) delta = metrics.gpsDurationS;

    if (delta <= 0) continue;

    const existing = await prisma.userQuestLog.findUnique({
      where: {
        userId_questId_questDate: {
          userId,
          questId: quest.id,
          questDate: dateYmd,
        },
      },
    });

    const nextProgress = (existing?.progressValue ?? 0) + delta;
    const isCompleted = nextProgress >= quest.targetVal || Boolean(existing?.isCompleted);

    await prisma.userQuestLog.upsert({
      where: {
        userId_questId_questDate: {
          userId,
          questId: quest.id,
          questDate: dateYmd,
        },
      },
      update: {
        progressValue: nextProgress,
        isCompleted,
      },
      create: {
        userId,
        questId: quest.id,
        questDate: dateYmd,
        progressValue: nextProgress,
        isCompleted,
        coinsAwarded: false,
      },
    });
  }
}