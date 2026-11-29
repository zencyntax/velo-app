import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma';

async function main() {
  // 1. Konfigurasi awal gamifikasi & batas anomali GPS (sesuai PRD & Design Brief)
  await prisma.appConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      streakFreezeCost: 50,
      maxFreezeStock: 3,
      minGpsDistanceM: 1000,
      minGpsDurationS: 600,
      minStreakWaterMl: 1000,
      minStreakSteps: 3000,
      maxWalkSpeedKmh: 12.0,
      maxRunSpeedKmh: 25.0,
      maxCyclingSpeedKmh: 55.0,
    },
  });

  // 2. Akun uji Admin (Bu Nisa) & Member (Raka)
  const adminPass = await bcrypt.hash('AdminVelo123!', 10);
  const memberPass = await bcrypt.hash('RakaVelo123!', 10);

  await prisma.user.upsert({
    where: { email: 'nisa.admin@velo.id' },
    update: {},
    create: {
      name: 'Bu Nisa',
      email: 'nisa.admin@velo.id',
      passwordHash: adminPass,
      role: 'admin',
    },
  });

  const raka = await prisma.user.upsert({
    where: { email: 'raka.member@velo.id' },
    update: {},
    create: {
      name: 'Raka',
      email: 'raka.member@velo.id',
      passwordHash: memberPass,
      role: 'member',
      coins: 120,
      currentStreak: 14,
      longestStreak: 14,
      streakFreezeCount: 2,
    },
  });

  // 3. Misi harian awal (jika tabel Quest masih kosong)
  const existingQuests = await prisma.quest.count();
  if (existingQuests === 0) {
    await prisma.quest.createMany({
      data: [
        {
          title: 'Minum 2.000 ml air hari ini',
          questType: 'water',
          targetVal: 2000,
          coinReward: 20,
          isActive: true,
        },
        {
          title: 'Capai 8.000 langkah kaki',
          questType: 'steps',
          targetVal: 8000,
          coinReward: 25,
          isActive: true,
        },
        {
          title: 'Lari atau jalan minimal 2 km',
          questType: 'gps_distance',
          targetVal: 2000,
          coinReward: 30,
          isActive: true,
        },
      ],
    });
  }

  // 4. Daily tip hari ini (jika belum ada)
  const today = new Date().toISOString().slice(0, 10);
  const existingTip = await prisma.dailyTip.findFirst({ where: { publishDate: today } });
  if (!existingTip) {
    await prisma.dailyTip.create({
      data: {
        title: 'Hidrasi sebelum duduk lama',
        content: 'Letakkan botol minum di dekat keyboard dan ambil tegukan kecil setiap 45 menit.',
        publishDate: today,
        isActive: true,
      },
    });
  }

  // 5. Challenge awal (jika tabel Challenge masih kosong)
  const existingChallenges = await prisma.challenge.count();
  if (existingChallenges === 0) {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    await prisma.challenge.create({
      data: {
        title: 'Tantangan Lari & Jalan 15 km',
        challengeType: 'distance',
        activityFilter: 'all',
        targetValue: 15000,
        bonusCoins: 100,
        startDate: now,
        endDate: nextWeek,
        isArchived: false,
      },
    });
  }

  console.log('Seed Velo selesai.');
  console.log('Member uji: raka.member@velo.id / RakaVelo123! (id:', raka.id, ')');
  console.log('Admin uji : nisa.admin@velo.id / AdminVelo123!');
}

main()
  .catch((e) => {
    console.error('Gagal menjalankan seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });