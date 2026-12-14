-- Jalankan sekali di Supabase > SQL Editor
create extension if not exists pgcrypto with schema extensions;

create table users(id uuid primary key default gen_random_uuid(), username text unique not null,
  pass_hash text not null, role text not null default 'warga' check(role in('admin','warga')),
  nama text, no_hp text, penyewa_nama text, alamat_asli text, jumlah_penghuni int,
  gagal int not null default 0, kunci_sampai timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table sessions(token uuid primary key default gen_random_uuid(),
  user_id uuid references users on delete cascade, expires_at timestamptz default now()+interval '7 days');
create table iuran(id uuid primary key default gen_random_uuid(), user_id uuid references users on delete cascade,
  jenis text not null check(jenis in('kas','air','lain')), periode date not null, jumlah bigint not null check(jumlah>=0),
  lunas boolean not null default false, jatuh_tempo date, keterangan text, paid_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now(), unique(user_id,jenis,periode));
create table pengeluaran(id uuid primary key default gen_random_uuid(), tanggal date not null, kategori text,
  keterangan text, jumlah bigint not null check(jumlah>=0),
  created_at timestamptz default now(), updated_at timestamptz default now());
create table info(id uuid primary key default gen_random_uuid(), tanggal date not null, kategori text,
  judul text not null, isi text,
  created_at timestamptz default now(), updated_at timestamptz default now());

-- Semua tabel tertutup; akses hanya lewat fungsi di bawah
alter table users enable row level security;
alter table sessions enable row level security;
alter table iuran enable row level security;
alter table pengeluaran enable row level security;
alter table info enable row level security;

create function touch() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
create trigger t1 before update on users for each row execute function touch();
create trigger t2 before update on iuran for each row execute function touch();
create trigger t3 before update on pengeluaran for each row execute function touch();
create trigger t4 before update on info for each row execute function touch();

