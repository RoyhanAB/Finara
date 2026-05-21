# Finara

Finara adalah aplikasi mobile personal finance tracker berbasis React Native + Expo. Aplikasi ini membantu mencatat pemasukan, pengeluaran, wallet/rekening, target tabungan, budget bulanan, laporan, hutang/piutang, tagihan rutin, kalender keuangan, privacy mode, dan financial health score.

Tagline: **Kelola uangmu lebih tenang, terarah, dan terukur.**

## Fitur Utama

- Auth email/password dengan Supabase Auth, dengan mode mock lokal jika env Supabase belum diisi.
- Dashboard saldo, summary bulan ini, financial health score, insight, target aktif, dan transaksi terbaru.
- Wallet CRUD dengan saldo otomatis berubah dari transaksi.
- Kategori default income dan expense.
- Transaction CRUD service dengan rule income, expense, dan transfer.
- Target tabungan, budget usage, laporan grafik, hutang/piutang, tagihan rutin, kalender keuangan.
- Privacy mode dan dark mode tersimpan via AsyncStorage.

## Tech Stack

- React Native
- Expo
- TypeScript strict
- Expo Router
- Supabase Auth dan Database
- React Hook Form + Zod
- date-fns
- react-native-chart-kit
- AsyncStorage
- lucide-react-native

## Install

```bash
npm install
```

## Environment Variables

Salin `.env.example` menjadi `.env` lalu isi:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Jika env kosong, Finara tetap bisa dicoba memakai mock auth dan AsyncStorage lokal.

## Setup Supabase

1. Buat project Supabase.
2. Buka SQL Editor.
3. Jalankan isi `supabase/schema.sql`.
4. Aktifkan email/password provider di Supabase Auth.
5. Isi `.env`.

Semua tabel memakai RLS dan policy agar user hanya bisa CRUD data miliknya sendiri.

## Menjalankan Aplikasi

```bash
npx expo start
```

Untuk Expo Go:

1. Jalankan `npx expo start`.
2. Scan QR dari aplikasi Expo Go.
3. Login demo bisa dipakai saat env Supabase kosong.

## Database Schema

Migration tersedia di `supabase/schema.sql` dan mencakup:

- `profiles`
- `wallets`
- `categories`
- `transactions`
- `savings_goals`
- `saving_transactions`
- `budgets`
- `debts`
- `bills`
- `app_settings`

## Roadmap

- Export CSV/PDF dan share report.
- Reminder push notification untuk tagihan dan hutang/piutang.
- Edit form lengkap untuk semua entity.
- Swipe action transaksi.
- Attachment receipt dan recurring transaction generator.
- Server-side RPC agar update saldo Supabase benar-benar atomic.
