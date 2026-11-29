# Product Requirements Document (PRD) — Velo

**Versi:** 1.1 (Gabungan Komprehensif)  
**Tanggal:** 21 November 2026  
**Nama Produk:** Velo  
**Platform:** Aplikasi Mobile Android (*Member*) & Aplikasi Web (*Member Web* & *Admin Dashboard*)  
**Konteks:** Proyek Tugas Kuliah  
**Status:** Siap digunakan sebagai acuan desain UI/UX, arsitektur sistem, dan pengembangan teknis  

---

## 1. Gambaran Umum & Problem Statement

**Velo** adalah aplikasi pencatat kebiasaan sehat (*wellness*) dan aktivitas fisik berbasis gamifikasi yang menghubungkan aplikasi **Android** untuk pengguna (*member*) dan **aplikasi web** yang mencakup **Portal Member Web** serta **Admin Dashboard**. Produk ini dirancang untuk membentuk rutinitas sehat harian yang konsisten melalui pencatatan cepat (minum air dan langkah kaki), pelacakan aktivitas fisik berbasis GPS ala Strava (jalan kaki, lari, dan bersepeda), sistem *daily streak* dengan evolusi bentuk api bertingkat, interaksi sosial dalam *squad*, serta penyimpanan lokal dan sinkronisasi data untuk penggunaan saat koneksi internet tidak stabil.

### 1.1 Problem Statement (Siapa yang Dirugikan & Mengapa)
* **Pengguna Akhir (*Member* — mahasiswa, pekerja muda, dan masyarakat umum):**
  * Sering gagal mempertahankan kebiasaan sehat lebih dari beberapa hari karena aplikasi pencatat konvensional terasa pasif, minim umpan balik visual yang memicu rasa pencapaian, serta tidak terhubung dengan dukungan teman sebaya (*social accountability*).
  * Ketika berolahraga di luar ruangan atau berada di area dengan koneksi internet tidak stabil, pengguna berisiko kehilangan data aktivitas atau terhambat mencatat progres apabila aplikasi bergantung penuh pada koneksi *online* secara terus-menerus.
* **Admin / Pengelola Program Kesehatan:**
  * Kesulitan menyusun tantangan berkala, mengukur tingkat konsistensi peserta secara agregat, maupun menyaring aktivitas fisik yang tidak wajar tanpa adanya dasbor pengelolaan dan moderasi terpusat.

---

## 2. Target Pengguna & Persona

### 2.1 Target Pengguna
* **Pengguna Akhir (*Member*):** Individu berusia 18–35 tahun yang terbiasa menggunakan ponsel Android untuk aktivitas harian dan menginginkan cara ringan, terukur, serta menyenangkan untuk menjaga hidrasi, langkah kaki, dan olahraga rutin—baik melalui ponsel saat bergerak maupun browser web saat mengakses dari laptop/PC.
* **Admin / Pengelola Program (*Admin*):** Penyelenggara tantangan kebugaran, pengurus unit/komunitas kesehatan, atau administrator sistem yang mengelola misi, aturan gamifikasi, laporan analitik, dan moderasi data melalui web.

### 2.2 Persona Utama

#### Persona 1: Raka (21 Tahun — Mahasiswa & Pengguna Aktif *Member*)
* **Latar Belakang:** Mahasiswa tingkat akhir yang sering duduk lama mengerjakan tugas dan baru mulai rutin lari sore serta bersepeda akhir pekan.
* **Kebiasaan & Hambatan:** Sering lupa minum air putih saat fokus di depan laptop dan mudah kehilangan motivasi olahraga kalau sendirian. Sinyal internet di jalur larinya terkadang putus-nyambung.
* **Kebutuhan di Velo:** Ingin mencatat minum dan langkah kaki dalam hitungan detik, merekam rute lari/sepeda lewat GPS meski sinyal sempat hilang lalu tersinkronisasi otomatis, melihat api *streak* terus naik, dan saling menyemangati teman satu *squad*.

#### Persona 2: Bu Nisa (29 Tahun — Koordinator Program Kebugaran / *Admin*)
* **Latar Belakang:** Pengelola program hidup sehat dan tantangan olahraga bulanan di lingkungan kampus/komunitas.
* **Kebiasaan & Hambatan:** Membutuhkan cara praktis untuk memperbarui tantangan jarak tempuh mingguan, melihat ringkasan keaktifan peserta tanpa merekap manual, dan mencegah peserta curang (misalnya merekam aktivitas lari sambil naik motor).
* **Kebutuhan di Velo:** Membutuhkan panel web admin yang ringkas untuk membuat misi/*challenge*, mengatur harga *Streak Freeze*, memantau analitik & ekspor laporan, serta memoderasi aktivitas GPS yang mencurigakan.

---

## 3. Goals & Non-Goals (Ruang Lingkup Produk)

### 3.1 Goals (*In-Scope* Versi 1)
1. **Mendorong retensi harian:** Membuat pengguna membuka aplikasi setiap hari melalui *quick logging* (minum & langkah kaki), misi harian (*daily quests*), sistem *daily streak* (reset `00:00` lokal), evolusi bentuk api bertingkat (hari ke-3, 10, 30, 50, 100, dan kelipatan 50), serta penggunaan *Streak Freeze*.
2. **Menyediakan pelacakan aktivitas terukur & tahan gangguan jaringan:** Menghadirkan perekaman aktivitas GPS ala Strava (jalan kaki, lari, bersepeda), visualisasi progres (*habit heatmap*, grafik mingguan, *personal best*), serta penyimpanan lokal (*offline storage*) dan antrean sinkronisasi otomatis/manual tanpa duplikasi data.
3. **Membangun motivasi sosial & pengingat cerdas:** Menghadirkan interaksi *squad/buddy*, *activity feed*, *kudos*, komentar singkat, fitur "colek" (*nudge*), *leaderboard* mingguan, serta notifikasi pengingat (*smart reminder*).
4. **Menyediakan akses lintas platform & kontrol penuh admin:** Mendukung akses pengguna melalui Android dan *Member Web*, serta menyediakan *Admin Dashboard* berbasis web untuk manajemen misi/*challenge*/*daily tips*, konfigurasi gamifikasi, analitik agregat, ekspor laporan (CSV/PDF), dan moderasi.

### 3.2 Non-Goals (*Out-of-Scope* Versi 1)
1. **Tidak menggunakan maskot karakter virtual:** Visualisasi kemajuan difokuskan pada indikator *streak*, evolusi bentuk api, *heatmap*, grafik, dan metrik aktivitas.
2. **Bukan layanan medis:** Tidak menyediakan diagnosis kesehatan, konsultasi dokter/psikolog *real-time*, maupun rekomendasi klinis.
3. **Tidak terintegrasi ke *smartwatch* khusus:** Pembacaan langkah hanya memanfaatkan sensor perangkat Android dan/atau *Health Connect*.
4. **Tidak melibatkan transaksi uang asli:** Koin, toko, dan *Streak Freeze* murni menggunakan mata uang virtual di dalam sistem tanpa *payment gateway* atau hadiah fisik.
5. **Tidak mencakup aplikasi iOS:** Pengembangan klien *mobile* difokuskan pada Android.

---

## 4. User Stories

### 4.1 Pengguna Akhir (*Member*)
* **US-01:** *Sebagai* pengguna, *saya ingin* mencatat konsumsi air minum dengan cepat dan melihat langkah kaki harian saya, *supaya* saya bisa memantau target hidrasi dan gerak harian tanpa repot.
* **US-02:** *Sebagai* pengguna, *saya ingin* menyelesaikan misi harian (*daily quests*) dan mendapatkan koin, *supaya* saya punya target harian yang jelas dan saldo koin untuk ditukarkan.
* **US-03:** *Sebagai* pengguna, *saya ingin* merekam sesi jalan kaki, lari, atau bersepeda menggunakan GPS lengkap dengan peta rute, durasi, jarak, *pace/speed*, dan kalori, *supaya* saya memiliki riwayat olahraga dan rekor pribadi yang terukur.
* **US-04:** *Sebagai* pengguna, *saya ingin* pencatatan kebiasaan dan rekaman GPS saya tetap tersimpan saat *offline* lalu tersinkronisasi otomatis ketika koneksi kembali, *supaya* data saya tidak hilang saat beraktivitas di area minim sinyal.
* **US-05:** *Sebagai* pengguna, *saya ingin* melihat *daily streak* dan perubahan bentuk api pada hari ke-3, 10, 30, 50, 100, serta kelipatan 50 berikutnya, *supaya* ketekunan harian saya terasa memuaskan secara visual.
* **US-06:** *Sebagai* pengguna, *saya ingin* membeli dan memakai *Streak Freeze* menggunakan koin, *supaya* *streak* saya tidak langsung hangus ke nol jika saya berhalangan 1 hari.
* **US-07:** *Sebagai* pengguna, *saya ingin* bergabung dengan *squad*, melihat aktivitas teman di *feed*, memberi *kudos*/komentar, mengirim "colek" (*nudge*), dan melihat *leaderboard* mingguan, *supaya* saya termotivasi oleh teman-teman saya.
* **US-08:** *Sebagai* pengguna, *saya ingin* mengakses ringkasan progres, *streak*, riwayat aktivitas GPS, dan *leaderboard* melalui browser web (*Member Web*), *supaya* saya tetap bisa memantau perkembangan saya saat memakai laptop/PC.

### 4.2 Admin / Pengelola Program (*Admin*)
* **US-09:** *Sebagai* admin, *saya ingin* membuat, mengubah, dan mengaktifkan misi harian, *daily tips*, serta *challenge* berjangka di panel web, *supaya* program kesehatan tetap dinamis tanpa perlu memperbarui aplikasi pengguna.
* **US-10:** *Sebagai* admin, *saya ingin* mengatur harga koin *Streak Freeze* dan syarat minimal aktivitas *streak*, *supaya* keseimbangan gamifikasi tetap terjaga.
* **US-11:** *Sebagai* admin, *saya ingin* melihat dasbor analitik keaktifan, distribusi *milestone* api, statistik aktivitas, dan mengekspor laporan, *supaya* saya dapat mengevaluasi keberhasilan program.
* **US-12:** *Sebagai* admin, *saya ingin* meninjau dan memoderasi aktivitas GPS yang terindikasi anomali serta menganulir poin yang tidak valid, *supaya* *leaderboard* dan data program tetap adil dan akurat.

---

## 5. Peta Jalan Fitur (MVP / v2 / Nanti)

| Kategori / Modul | MVP (Versi 1 — Wajib Rilis) | v2 (Pengembangan Berikutnya) | Nanti (*Future / Backlog*) |
| :--- | :--- | :--- | :--- |
| **Autentikasi & Profil** | Registrasi, login email/password, pemisahan peran (`member` vs `admin`), pengaturan target harian (minum, langkah, aktivitas). | Login dengan akun Google (*OAuth*), kustomisasi foto/avatar profil. | Autentikasi biometrik & integrasi SSO kampus/instansi. |
| **Wellness & Misi Harian** | *Quick log* minum air, baca langkah (sensor HP / *Health Connect*), daftar misi harian (*daily quests*), klaim koin, *daily tips*. | Pencatatan kualitas/jam tidur & *mood* harian, misi dinamis berdasarkan tingkat kebugaran pengguna. | Saran target adaptif berbasis tren kebiasaan mingguan. |
| **GPS Activity Tracker** | Rekam jalan kaki, lari, dan bersepeda (durasi, jarak, *pace/speed*, kalori, rute peta), riwayat & rekor pribadi (*personal best*). | *Auto-pause* saat berhenti bergerak, ekspor/berbagi kartu ringkasan rute sebagai gambar. | Deteksi segmen rute populer & perbandingan waktu tempuh pada rute yang sama. |
| **Streak & Gamifikasi** | *Daily streak* (reset `00:00` lokal), evolusi bentuk api (hari ke-3, 10, 30, 50, 100, kelipatan 50), toko & pemakaian *Streak Freeze*, *challenge* jarak/frekuensi. | Lencana pencapaian (*achievement badges*) khusus per kategori olahraga, tema warna api opsional. | Sistem liga/divisi musiman antar *squad*. |
| **Sosial & Notifikasi** | Buat/gabung *squad* pakai kode undangan, *activity feed*, *kudos* & komentar, "colek" (*nudge*), *leaderboard* mingguan, *smart reminder* harian & peringatan malam. | Pencarian teman publik, notifikasi *in-app* terpusat (*notification center*). | Obrolan grup (*squad chat*) & tantangan head-to-head 1 lawan 1. |
| **Offline & Sinkronisasi** | Penyimpanan lokal di Android, antrean *sync* otomatis/manual saat *online*, pencegahan duplikasi via `client_uuid`, indikator status *sync*. | Resolusi konflik lanjutan lintas perangkat secara *real-time*. | *Background periodic sync* teroptimasi hemat daya tingkat lanjut. |
| **Portal Member Web** | Login member di web, dasbor ringkasan *streak*/api/koin, riwayat & peta rute aktivitas GPS, *habit heatmap*, misi/*challenge*, *feed* & *leaderboard*. | Input manual log minum & penukaran *Streak Freeze* langsung dari *Member Web*. | Pembuat rencana rute (*route planner*) di web yang dikirim ke Android. |
| **Panel Web Admin** | Login admin, CRUD misi harian, *daily tips*, *challenge*, pengaturan harga *freeze* & syarat minimal, dasbor analitik + ekspor CSV/PDF, moderasi anomali GPS & akun. | Peta *heatmap* sebaran rute agregat seluruh peserta, *log* audit perubahan konfigurasi admin. | Deteksi anomali GPS otomatis berbasis pola percepatan & penjadwalan kampanye massal. |

---

## 6. Spesifikasi Fitur & Functional Requirement Detail (MVP)

### 6.1 Modul Aplikasi Android (*Member*)

* **F-01 — Autentikasi & Pengaturan Target Harian:**
  * Pengguna dapat membuat akun baru, *login*, dan mengubah profil dasar.
  * Pengguna dapat mengatur target pribadi: target minum harian (`daily_water_target_ml`), target langkah kaki harian (`daily_step_target`), dan target jarak/durasi aktivitas fisik (`daily_activity_target_km`).
* **F-02 — Pencatatan Minum & Pelacakan Langkah Kaki:**
  * **Quick Water Logger:** Tombol tambah cepat (`+250 ml`, `+500 ml`, atau input kustom) yang langsung memperbarui *progress bar* hidrasi harian.
  * **Step Counter:** Membaca langkah kaki dari sensor pedometer Android atau *Health Connect* secara berkala dan menyimpannya pada ringkasan harian.
* **F-03 — Misi Harian (*Daily Quests*) & Koin:**
  * Menampilkan daftar misi harian aktif beserta progres saat ini dan imbalan koinnya.
  * Sistem otomatis memperbarui progres misi dari log minum, langkah kaki, atau aktivitas GPS.
  * Pengguna dapat mengklaim koin ketika misi selesai; klaim misi menambah saldo `coins` dan menandai syarat *streak* hari berjalan terpenuhi.
* **F-04 — GPS Activity Tracker (Jalan Kaki, Lari & Bersepeda):**
  * Pengguna memilih jenis olahraga (`walk`, `run`, atau `cycling`), memulai sesi (*Start*), menjeda (*Pause*), melanjutkan (*Resume*), dan mengakhiri sesi (*Finish*).
  * Selama sesi berlangsung, layar menampilkan timer durasi, jarak tempuh (meter/km), *pace* (menit/km) atau kecepatan (km/jam), estimasi kalori terbakar, dan jejak rute pada peta secara *real-time*.
  * Setelah sesi selesai, pengguna dapat memberi judul sesi, melihat ringkasan rute, dan sistem mengevaluasi pembaruan rekor pribadi (*personal best*) serta pemenuhan syarat *streak*.
* **F-05 — Daily Streak, Evolusi Bentuk Api & Streak Freeze:**
  * **Aturan Waktu:** Satu hari berlaku dari pukul `00:00` hingga `23:59` sesuai zona waktu lokal pengguna.
  * **Syarat Harian:** *Streak* bertambah `+1` pada pergantian hari jika pengguna menyelesaikan minimal 1 misi/aktivitas harian yang memenuhi ambang batas.
  * **Tingkatan Bentuk Api (*Flame Evolution*):**
    * **0 – 2 Hari:** Fase awal (api utama belum terbuka; menampilkan hitung mundur menuju hari ke-3).
    * **Hari ke-3 (3 – 9 Hari):** Api Pembuka (Tier 1).
    * **Hari ke-10 (10 – 29 Hari):** Api Tier 2.
    * **Hari ke-30 (30 – 49 Hari):** Api Tier 3.
    * **Hari ke-50 (50 – 99 Hari):** Api Tier 4.
    * **Hari ke-100 (100 – 149 Hari):** Api Tier 5.
    * **Kelipatan 50 Setelah 100 (150, 200, 250, dst.):** Setiap kelipatan 50 hari membuka tingkat bentuk api berikutnya.
  * **Streak Freeze:** Pengguna dapat membeli item *Streak Freeze* di toko menggunakan koin selama saldo mencukupi dan belum melewati `max_freeze_stock`. Jika 1 hari terlewat tanpa aktivitas yang memenuhi syarat dan `streak_freeze_count > 0`, sistem memakai `1` *Streak Freeze* agar *streak* dan bentuk api tidak hangus; jika `0`, *streak* kembali ke `0`.
* **F-06 — Progres, Rekor Pribadi & Toko Koin:**
  * Menampilkan *habit heatmap* (kalender konsistensi harian), grafik akumulasi langkah/jarak mingguan, dan daftar rekor pribadi (jarak terjauh, durasi terlama, *pace* terbaik).
  * Halaman toko koin menampilkan saldo koin saat ini, stok *Streak Freeze* yang dimiliki, dan tombol pembelian *Streak Freeze*.
* **F-07 — Squad, Activity Feed, Kudos, Nudge & Leaderboard:**
  * **Squad/Buddy:** Pengguna dapat membuat grup *squad* (mendapatkan `invite_code`) atau bergabung ke *squad* teman.
  * **Activity Feed:** Menampilkan aktivitas olahraga teman satu *squad* lengkap dengan peta rute mini, jenis olahraga, jarak, durasi, dan ikon api sesuai level *streak*-nya.
  * **Kudos & Komentar:** Pengguna dapat menekan tombol *Kudos* dan menulis komentar singkat pada aktivitas teman.
  * **Colek (*Nudge*):** Pengguna dapat mengirim pengingat singkat kepada anggota *squad* yang status *streak* hariannya belum aman.
  * **Leaderboard Mingguan:** Papan peringkat anggota *squad* berdasarkan konsistensi/poin aktivitas selama minggu berjalan.
* **F-08 — Smart Reminder (Notifikasi):**
  * Pengingat jadwal minum air / aktivitas ringan pada jam yang diatur.
  * Peringatan otomatis pada malam hari (misalnya pukul `20:00` / `22:00`) khusus bagi pengguna yang belum mengamankan *streak* hari itu.
* **F-09 — Mode Offline & Sinkronisasi Data:**
  * Pencatatan minum, langkah kaki, dan perekaman sesi GPS tetap berjalan normal tanpa koneksi internet dengan menyimpan data di database lokal perangkat (`sync_status = pending`).
  * Saat koneksi internet kembali tersedia (atau saat pengguna menekan tombol sinkronisasi manual), sistem mengirimkan antrean data ke server menggunakan `client_uuid` unik agar tidak terjadi duplikasi koin, aktivitas, maupun penghitungan *streak*.
  * Antarmuka menampilkan status sinkronisasi dengan jelas (*Tersinkronisasi*, *Menunggu sinkronisasi*, atau *Gagal sinkron — coba lagi*).

### 6.2 Modul Aplikasi Web (*Member Web* & *Admin Dashboard*)

* **W-01 — Portal Member Web:**
  * Pengguna dapat *login* di browser web menggunakan akun yang sama dengan aplikasi Android.
  * Menampilkan dasbor *streak*, bentuk api aktif, sisa *Streak Freeze*, saldo koin, *habit heatmap*, riwayat & detail peta rute aktivitas GPS, daftar misi/*challenge*, *activity feed* *squad*, dan *leaderboard* mingguan.
* **W-02 — Autentikasi & Otorisasi Admin:**
  * Halaman *login* khusus admin; seluruh *endpoint* admin memverifikasi `role = admin` di *backend*.
* **W-03 — Manajemen Misi Harian, Challenge & Daily Tips:**
  * CRUD (*Create, Read, Update, Activate/Deactivate*) misi harian beserta penentuan target dan hadiah koin.
  * CRUD tantangan berjangka waktu (*challenge*) termasuk tantangan berbasis total jarak atau jumlah sesi olahraga pada rentang tanggal tertentu.
  * CRUD konten dan jadwal tayang *daily tips* kesehatan untuk ditampilkan di beranda Android dan *Member Web*.
* **W-04 — Pengaturan Konfigurasi Gamifikasi:**
  * Form pengaturan untuk mengubah harga koin *Streak Freeze* (`streak_freeze_cost`), batas stok maksimal *Streak Freeze* per pengguna (`max_freeze_stock`), serta syarat minimal jarak/durasi aktivitas GPS agar sah dihitung sebagai pemenuhan *streak*.
* **W-05 — Dasbor Analitik & Ekspor Laporan:**
  * Visualisasi kartu ringkasan dan grafik: jumlah pengguna aktif harian/mingguan, rata-rata *streak*, distribusi pengguna berdasarkan *milestone* api (3, 10, 30, 50, 100, 150+), tingkat penyelesaian misi, rata-rata konsumsi air & langkah kaki, serta total jarak dan kategori olahraga terpopuler.
  * Tombol ekspor laporan rekapitulasi ke format **CSV** atau **PDF**.
* **W-06 — Moderasi Aktivitas & Manajemen Pengguna:**
  * Daftar aktivitas GPS dengan filter status (`approved`, `flagged`, `rejected`), menampilkan detail jarak, durasi, kecepatan rata-rata, dan rute untuk mendeteksi anomali (misalnya aktivitas lari dengan kecepatan kendaraan bermotor).
  * Aksi moderasi: menyetujui aktivitas, menolak aktivitas beserta menganulir perolehan koin terkait, serta menangguhkan (`suspend`) atau mengaktifkan kembali akun pengguna.

---

## 7. Arsitektur Navigasi & Wireframe Konseptual

### 7.1 Navigasi Utama Android (5 Tab Utama)
1. **Beranda (*Home*):** Kartu status *streak* & ikon bentuk api aktif + progres menuju *milestone* berikutnya, indikator *Streak Freeze*, status sinkronisasi, *quick log* minum, ringkasan langkah kaki, daftar misi harian, dan *daily tip*.
2. **Aktivitas (*Track*):** Pemilih jenis olahraga (Jalan Kaki, Lari, Sepeda), tampilan peta & tombol *Start/Pause/Finish*, serta indikator sinyal GPS.
3. **Progres (*Stats*):** *Habit heatmap* bulanan, grafik mingguan, rekor pribadi (*personal best*), dan riwayat sesi aktivitas lengkap.
4. **Sosial (*Squad*):** Tab *Activity Feed* (rute teman, *Kudos*, komentar) dan tab *Squad & Leaderboard* (status *streak* teman, tombol *Colek/Nudge*, peringkat mingguan).
5. **Profil & Toko (*Profile*):** Saldo koin, toko penukaran *Streak Freeze*, pengaturan target harian, dan pengaturan jadwal *reminder*.

### 7.2 Navigasi Utama Aplikasi Web
* **Portal Member Web:** Dashboard Ringkasan & Streak, Riwayat & Peta Rute Aktivitas, Misi & Challenge, serta Squad & Leaderboard.
* **Panel Web Admin (Sidebar):** Dashboard Analitik & Laporan (ekspor CSV/PDF), Misi Harian & Challenge, Daily Tips, Konfigurasi Gamifikasi, serta Moderasi & Pengguna.

---

## 8. Sketsa Data Model (Entitas & Field Kunci)

| Entitas | Field Kunci | Relasi Utama |
| :--- | :--- | :--- |
| **`users`** | `id` (PK), `name`, `email`, `password_hash`, `role` (`member`/`admin`), `account_status`, `daily_water_target_ml`, `daily_step_target`, `daily_activity_target_km`, `coins`, `current_streak`, `longest_streak`, `streak_freeze_count`, `last_streak_eval_date`, `timezone` | Induk untuk log harian, aktivitas GPS, misi, *challenge*, dan keanggotaan *squad*. |
| **`daily_wellness_logs`** | `id` (PK), `user_id` (FK), `log_date`, `water_ml`, `steps`, `step_source`, `client_uuid` (UNIQUE), `sync_status` (`synced`/`pending`) | Milik 1 `users`. |
| **`gps_activities`** | `id` (PK), `user_id` (FK), `activity_type` (`walk`/`run`/`cycling`), `title`, `started_at`, `ended_at`, `duration_seconds`, `distance_meters`, `avg_pace_or_speed`, `calories_burned`, `route_polyline`, `moderation_status`, `client_uuid` (UNIQUE), `sync_status` | Milik 1 `users`; memiliki banyak `activity_interactions`. |
| **`quests` & `user_quest_logs`** | `quests`: `id` (PK), `title`, `quest_type`, `target_value`, `coin_reward`, `is_active`<br>`user_quest_logs`: `id` (PK), `user_id` (FK), `quest_id` (FK), `quest_date`, `progress_value`, `is_completed`, `coins_awarded` | Menghubungkan `users` dengan misi harian yang dikelola admin. |
| **`challenges` & `user_challenges`** | `challenges`: `id` (PK), `title`, `challenge_type`, `activity_filter`, `target_value`, `bonus_coins`, `start_date`, `end_date`<br>`user_challenges`: `id` (PK), `user_id` (FK), `challenge_id` (FK), `current_progress`, `is_completed` | Menghubungkan `users` dengan tantangan berjangka waktu. |
| **`daily_tips` & `app_configs`** | `daily_tips`: `id` (PK), `title`, `content`, `publish_date`, `is_active`<br>`app_configs`: `id` (PK), `streak_freeze_cost`, `min_gps_distance_m`, `min_gps_duration_s`, `max_freeze_stock` | Dikelola oleh `admin` untuk konfigurasi global aplikasi. |
| **`squads` & `squad_members`** | `squads`: `id` (PK), `name`, `invite_code` (UNIQUE), `created_by` (FK)<br>`squad_members`: `id` (PK), `squad_id` (FK), `user_id` (FK), `joined_at` | Relasi *many-to-many* antar `users` dalam grup sosial. |
| **`activity_interactions` & `nudges`** | `activity_interactions`: `id` (PK), `gps_activity_id` (FK), `user_id` (FK), `type` (`kudos`/`comment`), `comment_text`<br>`nudges`: `id` (PK), `sender_id` (FK), `receiver_id` (FK), `nudge_date` | Mencatat interaksi sosial di *feed* dan pengingat antar teman. |
| **`moderation_logs`** | `id` (PK), `admin_id` (FK), `target_type`, `target_id`, `action`, `reason`, `created_at` | Mencatat jejak audit tindakan moderasi admin. |

---

## 9. Persyaratan Teknis, Edge Case & Failure State

### 9.1 Persyaratan Teknis & Non-Fungsional
* **Idempotensi Sinkronisasi:** Setiap catatan *offline* membawa `client_uuid`; *backend* mengabaikan pemrosesan ulang jika `client_uuid` sudah tercatat.
* **Keandalan Pelacakan GPS:** Perekaman lokasi tetap berjalan saat layar ponsel terkunci (*foreground service* dengan notifikasi aktif) dan menyimpan titik koordinat secara bertahap di penyimpanan lokal agar tidak hilang bila aplikasi tertutup tiba-tiba.
* **Keamanan:** Kata sandi di-*hash* di server, komunikasi melalui HTTPS, dan validasi hak akses admin dilakukan di sisi *backend*.
* **Performa & Responsivitas:** Aksi *quick log* minum dan pembaruan UI lokal berjalan instan tanpa menunggu respons jaringan selesai.

### 9.2 Edge Case & Failure State
| Skenario / Kondisi | Perilaku Sistem yang Diharapkan |
| :--- | :--- |
| **Pengguna merekam aktivitas GPS secara *offline* melewati batas tengah malam (`00:00`)** | Tanggal kelulusan *streak* dihitung berdasarkan waktu mulai/selesai aktivitas (`recorded_at` / `started_at`) sesuai zona waktu lokal pengguna saat sesi dilakukan, bukan waktu saat data baru tersinkronisasi. |
| **Koneksi putus-nyambung saat *sync* sehingga *request* terkirim dua kali** | *Backend* memeriksa `client_uuid`. Jika `client_uuid` sudah tersimpan, server mengembalikan status sukses tanpa menggandakan koin, *log*, maupun hitungan *streak*. |
| **Sinyal GPS hilang sementara atau koordinat melompat ekstrem saat olahraga** | Aplikasi tetap melanjutkan penghitungan waktu dan titik koordinat yang valid di penyimpanan lokal, serta menyaring lonjakan koordinat tidak masuk akal agar jarak tidak melonjak palsu. |
| **Aktivitas lari/jalan terdeteksi berkecepatan kendaraan bermotor** | Sistem menandai aktivitas sebagai `flagged` (atau admin meninjaunya di panel web); aktivitas berstatus `rejected` tidak dihitung di *leaderboard* dan koinnya dapat dianulir. |
| **Pengguna lupa menekan tombol klaim misi sebelum pukul `00:00`** | Jika progres misi sudah memenuhi target pada hari tersebut, sistem tetap memperhitungkan pemenuhan syarat *streak* atau menyediakan mekanisme klaim tertunda yang jelas tanpa memanipulasi hari berikutnya. |
| **Pengguna mencoba membeli *Streak Freeze* saat koin kurang atau stok penuh** | Tombol beli dinonaktifkan atau menampilkan pesan alasan yang jelas (*"Koin tidak mencukupi"* / *"Stok Streak Freeze sudah maksimal"*), dan server menolak *request* jika dipaksa. |
| **Izin lokasi (GPS), sensor langkah, atau notifikasi ditolak pengguna** | Aplikasi tidak *crash*; fitur lain tetap dapat digunakan, sementara fitur terkait menampilkan penjelasan singkat dan tombol untuk membuka pengaturan izin perangkat. |
| **Kegagalan server / jaringan saat *Member Web* atau *Android* memuat data** | Menampilkan status jaringan terputus/gagal memuat dengan tombol *"Coba Lagi"*; di Android, data lokal terakhir tetap tampil dengan label status belum tersinkronisasi. |

---

## 10. Success Metrics & Kriteria Penerimaan (QA Checklist)

### 10.1 Success Metrics
| Kategori | Metrik Keberhasilan | Target Prototipe / Evaluasi |
| :--- | :--- | :--- |
| **Kelengkapan Alur Utama** | Keberhasilan demonstrasi *end-to-end* seluruh skenario MVP (pencatatan harian, GPS tracker, *offline sync*, *streak* + evolusi api, *Streak Freeze*, sosial, *Member Web*, dan *Admin Web*). | **100%** skenario utama berjalan tanpa error kritis saat pengujian/demo. |
| **Keandalan Sinkronisasi** | Tingkat keberhasilan sinkronisasi data *offline* ke server tanpa kehilangan data maupun duplikasi koin/aktivitas. | **100%** data antrean `pending` tersinkronisasi akurat berdasarkan `client_uuid`. |
| **Kecepatan Aksi Harian** | Waktu yang dibutuhkan pengguna untuk mencatat minum atau menyelesaikan *check-in* harian di Android. | **< 10 detik** sejak membuka aplikasi. |
| **Retensi & Keterlibatan Uji Coba** | Proporsi pengguna uji yang mempertahankan *streak* minimal mencapai *milestone* api pembuka (**hari ke-3**) selama periode pengujian. | **≥ 70%** peserta uji mencapai *milestone* hari ke-3. |
| **Keamanan & Moderasi** | Tingkat penolakan akses tidak sah ke endpoint admin serta keberhasilan deteksi/moderasi aktivitas anomali. | **0** akses admin berhasil ditembus oleh akun `member`. |

### 10.2 Kriteria Penerimaan (QA Checklist)
| Kode | Skenario Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- |
| **QA-01** | Pencatatan minum & langkah | Progres harian langsung bertambah dan terhubung ke progres misi harian terkait. |
| **QA-02** | Perekaman aktivitas GPS | Sesi jalan/lari/sepeda menghasilkan durasi, jarak, *pace/speed*, kalori, dan rute peta yang tersimpan di riwayat. |
| **QA-03** | Sinkronisasi *offline* | Data *log* & sesi GPS yang dibuat saat mode pesawat tersimpan lokal dengan status *pending*, lalu otomatis terkirim saat *online* tanpa koin ganda. |
| **QA-04** | Kenaikan *streak* & evolusi api | *Streak* naik `+1` setelah syarat harian terpenuhi; bentuk api berubah tepat pada hari ke-3, 10, 30, 50, 100, dan kelipatan 50. |
| **QA-05** | Pembelian & pemakaian *Streak Freeze* | Koin berkurang sesuai harga saat membeli *Streak Freeze*; saat 1 hari bolong, saldo *freeze* berkurang `1` dan *streak* tetap aman. |
| **QA-06** | Interaksi *Squad*, *Kudos* & *Nudge* | Aktivitas teman tampil di *feed*, *Kudos*/komentar tersimpan, *nudge* terkirim ke teman yang belum aman *streak*-nya, dan *leaderboard* terurut sesuai skor. |
| **QA-07** | Akses *Member Web* & Moderasi Admin | Pengguna dapat melihat progres, rute GPS, dan *leaderboard* di *Member Web*; admin dapat mengelola misi/*challenge*/tips, mengubah harga *freeze*, mengekspor laporan, dan menolak aktivitas GPS anomali beserta menganulir poinnya. |

---

## 11. Open Questions

1. **Ambang batas kelulusan *streak* harian:** Berapa angka minimum spesifik yang ditetapkan untuk kelulusan otomatis harian (misalnya minimal 1 misi selesai, atau langsung sah jika minum ≥ 1.000 ml / langkah ≥ 3.000 / olahraga GPS ≥ 1 km atau ≥ 10 menit)?
2. **Batas stok dan pemakaian *Streak Freeze*:** Berapa batas maksimal stok *Streak Freeze* yang boleh disimpan pengguna sekaligus (misalnya maksimal 2 atau 3), dan apakah ada masa tunggu (*cooldown*) pemakaian?
3. **Formula skor *Leaderboard Mingguan*:** Apakah peringkat mingguan dihitung berdasarkan gabungan koin yang diperoleh minggu itu, total jarak tempuh olahraga, atau kombinasi konsistensi hari aktif + poin misi?
4. **Ambang batas deteksi anomali GPS:** Berapa batas kecepatan maksimum yang otomatis menandai aktivitas sebagai `flagged` untuk masing-masing kategori (misalnya jalan kaki > 12 km/jam, lari > 25 km/jam, bersepeda > 55 km/jam)?
5. **Pilihan *tech stack* final:** Framework dan layanan spesifik apa yang dipilih tim untuk Android (Kotlin/Jetpack Compose atau Flutter), Web (React/Next.js/Vue/Laravel), *Backend* & Database, penyedia peta, serta *push notification*?