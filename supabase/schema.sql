create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  user_id uuid generated always as (id) stored,
  full_name text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('cash','bank','ewallet','savings','investment','other')),
  balance numeric not null default 0,
  initial_balance numeric not null default 0,
  icon text not null default 'Wallet',
  color text not null default '#10B981',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income','expense')),
  icon text not null default 'CircleDollarSign',
  color text not null default '#10B981',
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  destination_wallet_id uuid references public.wallets(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  type text not null check (type in ('income','expense','transfer')),
  amount numeric not null check (amount > 0),
  date timestamptz not null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transaction_transfer_destination check (
    (type = 'transfer' and destination_wallet_id is not null)
    or (type in ('income','expense'))
  )
);

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric not null check (target_amount > 0),
  current_amount numeric not null default 0,
  deadline date,
  icon text not null default 'PiggyBank',
  color text not null default '#10B981',
  status text not null default 'on_track' check (status in ('on_track','behind','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saving_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.savings_goals(id) on delete cascade,
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  type text not null check (type in ('deposit','withdraw')),
  amount numeric not null check (amount > 0),
  date timestamptz not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  amount numeric not null check (amount > 0),
  month int not null check (month between 1 and 12),
  year int not null check (year >= 2020),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id, month, year)
);

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  person_name text not null,
  type text not null check (type in ('debt','receivable')),
  amount numeric not null check (amount > 0),
  remaining_amount numeric not null check (remaining_amount >= 0),
  due_date date,
  status text not null default 'unpaid' check (status in ('unpaid','partially_paid','paid')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount numeric not null check (amount > 0),
  due_date date not null,
  repeat_type text not null default 'monthly' check (repeat_type in ('none','daily','weekly','monthly','yearly')),
  wallet_id uuid references public.wallets(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'unpaid' check (status in ('unpaid','paid','overdue')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  currency text not null default 'IDR',
  date_format text not null default 'dd MMM yyyy',
  privacy_mode boolean not null default false,
  dark_mode boolean not null default false,
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists wallets_updated_at on public.wallets;
create trigger wallets_updated_at before update on public.wallets for each row execute function public.set_updated_at();
drop trigger if exists transactions_updated_at on public.transactions;
create trigger transactions_updated_at before update on public.transactions for each row execute function public.set_updated_at();
drop trigger if exists savings_goals_updated_at on public.savings_goals;
create trigger savings_goals_updated_at before update on public.savings_goals for each row execute function public.set_updated_at();
drop trigger if exists budgets_updated_at on public.budgets;
create trigger budgets_updated_at before update on public.budgets for each row execute function public.set_updated_at();
drop trigger if exists debts_updated_at on public.debts;
create trigger debts_updated_at before update on public.debts for each row execute function public.set_updated_at();
drop trigger if exists bills_updated_at on public.bills;
create trigger bills_updated_at before update on public.bills for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.savings_goals enable row level security;
alter table public.saving_transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.debts enable row level security;
alter table public.bills enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "profiles own data" on public.profiles;
create policy "profiles own data" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "wallets own data" on public.wallets;
create policy "wallets own data" on public.wallets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "categories own data" on public.categories;
create policy "categories own data" on public.categories for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "transactions own data" on public.transactions;
create policy "transactions own data" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "savings goals own data" on public.savings_goals;
create policy "savings goals own data" on public.savings_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "saving transactions own data" on public.saving_transactions;
create policy "saving transactions own data" on public.saving_transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "budgets own data" on public.budgets;
create policy "budgets own data" on public.budgets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "debts own data" on public.debts;
create policy "debts own data" on public.debts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "bills own data" on public.bills;
create policy "bills own data" on public.bills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "settings own data" on public.app_settings;
create policy "settings own data" on public.app_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
