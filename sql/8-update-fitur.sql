-- Jalankan SEKALI di SQL Editor. GANTI password bendahara di baris paling bawah dulu.
alter table users drop constraint users_role_check, add constraint users_role_check check(role in('admin','bendahara','warga'));
alter table users add column meter_terakhir numeric;
alter table iuran add column meter_awal numeric, add column meter_akhir numeric;
alter table iuran drop constraint iuran_user_id_fkey, add constraint iuran_user_id_fkey foreign key(user_id) references users on delete restrict;
create table arsip(id uuid primary key default gen_random_uuid(), tahun int, bulan text, tipe text, blok text, total bigint, created_at timestamptz default now());
create table riwayat(id bigint generated always as identity primary key, waktu timestamptz default now(), oleh text, aksi text, tabel text, rincian text);
alter table arsip enable row level security;
alter table riwayat enable row level security;

create function tgl_kas(i iuran) returns date language sql stable as
$$ select case when i.jenis='lain' or i.paid_at is null then i.periode else (i.paid_at at time zone 'Asia/Jakarta')::date end $$;

create function catat() returns trigger language plpgsql security definer set search_path=public as $$
declare r jsonb; lama text; begin
  if current_setting('app.tutup',true)='1' then return null; end if;
  if tg_op='DELETE' then r:=to_jsonb(old); else r:=to_jsonb(new); end if;
  if tg_op='UPDATE' then lama:='(sebelumnya Rp'||(to_jsonb(old)->>'jumlah')||')'; end if;
  insert into riwayat(oleh,aksi,tabel,rincian) values(current_setting('app.user',true),
    case tg_op when 'INSERT' then 'Tambah' when 'UPDATE' then 'Ubah' else 'Hapus' end, tg_table_name,
    concat_ws(' ',(select username from users where id=(r->>'user_id')::uuid), r->>'jenis', r->>'kategori', r->>'keterangan',
      coalesce(r->>'periode',r->>'tanggal'), 'Rp'||(r->>'jumlah'), case r->>'lunas' when 'true' then 'lunas' when 'false' then 'belum bayar' end, lama));
  return null;
end $$;
create trigger log_iuran after insert or update or delete on iuran for each row execute function catat();
create trigger log_keluar after insert or update or delete on pengeluaran for each row execute function catat();

create or replace function app_data(p_token uuid) returns json language plpgsql security definer set search_path=public as $$
declare u users:=app_me(p_token); a boolean; begin
  a := u.role in('admin','bendahara');
  return json_build_object(
   'me', to_jsonb(u)-'pass_hash',
   'users', (select coalesce(json_agg(to_jsonb(x)-'pass_hash' order by username),'[]') from users x where a and role='warga'),
   'iuran', (select coalesce(json_agg(q order by periode desc, username),'[]') from
       (select i.*, x.username, x.nama from iuran i left join users x on x.id=i.user_id where a or i.user_id=u.id) q),
   'rekap', (select coalesce(json_agg(q),'[]') from (select bulan, blok, sum(total) total from
       (select to_char(tgl_kas(i),'YYYY-MM') bulan, coalesce(left(x.username,1),'Lain') blok, i.jumlah total
          from iuran i left join users x on x.id=i.user_id where i.lunas
        union all select bulan,blok,total from arsip where tipe='masuk') z group by 1,2) q),
   'pengeluaran', (select coalesce(json_agg(z.j order by z.t desc),'[]') from
       (select tanggal::text t, to_jsonb(p) j from pengeluaran p
        union all select bulan||'-01', jsonb_build_object('tanggal',bulan||'-01','jumlah',total,'kategori','Arsip',
          'keterangan','Rekap arsip '||bulan,'arsip',true) from arsip where tipe='keluar') z),
   'info', (select coalesce(json_agg(n order by tanggal desc),'[]') from info n),
   'riwayat', (select coalesce(json_agg(h),'[]') from (select * from riwayat where a order by id desc limit 100) h));
end $$;

create or replace function app_admin(p_token uuid, p_aksi text, d jsonb) returns void language plpgsql security definer set search_path=public,extensions as $$
declare me users:=app_me(p_token); v uuid:=coalesce(nullif(d->>'id','')::uuid, gen_random_uuid()); hp text;
  uid uuid; per date; awal numeric; akhir numeric; lama iuran; th int; bayar timestamptz; begin
  if not (me.role='admin' or (me.role='bendahara' and (p_aksi in('iuran','tagihan','pengeluaran','meter')
      or (p_aksi='hapus' and d->>'tabel' in('iuran','pengeluaran'))))) then raise exception 'Anda tidak punya akses'; end if;
  perform set_config('app.user',me.username,true);
  if p_aksi='users' then
    if upper(d->>'username') !~ '^[EFGH][0-9]+$' then raise exception 'Nomor rumah harus seperti H225'; end if;
    if length(d->>'no_hp')<4 then raise exception 'No HP tidak valid'; end if;
    select no_hp into hp from users where id=v;
    insert into users(id,username,pass_hash,nama,no_hp) values(v,upper(d->>'username'),
      crypt(right(d->>'no_hp',4),gen_salt('bf')),d->>'nama',d->>'no_hp')
    on conflict(id) do update set username=excluded.username, nama=excluded.nama, no_hp=excluded.no_hp, gagal=0, kunci_sampai=null;
  elsif p_aksi='iuran' then
    bayar := (nullif(d->>'tgl_bayar','')::date + time '12:00') at time zone 'Asia/Jakarta';
    insert into iuran(id,user_id,jenis,periode,jumlah,lunas,jatuh_tempo,keterangan,paid_at)
    values(v,nullif(d->>'user_id','')::uuid,d->>'jenis',((d->>'periode')||'-01')::date,(d->>'jumlah')::bigint,
      (d->>'lunas')::boolean,nullif(d->>'jatuh_tempo','')::date,d->>'keterangan',case when (d->>'lunas')::boolean then coalesce(bayar,now()) end)
    on conflict(id) do update set user_id=excluded.user_id, jenis=excluded.jenis, periode=excluded.periode,
      jumlah=excluded.jumlah, lunas=excluded.lunas, jatuh_tempo=excluded.jatuh_tempo, keterangan=excluded.keterangan,
      paid_at=case when excluded.lunas then coalesce(bayar,iuran.paid_at,now()) end;
  elsif p_aksi='tagihan' then
    insert into iuran(user_id,jenis,periode,jumlah,jatuh_tempo)
    select id,d->>'jenis',((d->>'periode')||'-01')::date,(d->>'jumlah')::bigint,nullif(d->>'jatuh_tempo','')::date
    from users where role='warga' on conflict do nothing;
  elsif p_aksi='meter' then
    uid:=(d->>'user_id')::uuid; per:=((d->>'periode')||'-01')::date; akhir:=(d->>'meter_akhir')::numeric;
    select * into lama from iuran where user_id=uid and jenis='air' and periode=per;
    if lama.lunas then raise exception 'Tagihan bulan ini sudah lunas'; end if;
    awal:=coalesce(nullif(d->>'meter_awal','')::numeric, lama.meter_awal, (select meter_terakhir from users where id=uid), 0);
    if akhir is null or akhir<awal then raise exception 'Meter akhir lebih kecil dari meter awal (%)', awal; end if;
    insert into iuran(user_id,jenis,periode,jumlah,jatuh_tempo,meter_awal,meter_akhir)
    values(uid,'air',per,round((akhir-awal)*(d->>'tarif')::numeric + coalesce(nullif(d->>'abonemen','')::numeric,0)),
      nullif(d->>'jatuh_tempo','')::date,awal,akhir)
    on conflict(user_id,jenis,periode) do update set jumlah=excluded.jumlah, jatuh_tempo=excluded.jatuh_tempo,
      meter_awal=excluded.meter_awal, meter_akhir=excluded.meter_akhir;
    update users set meter_terakhir=akhir where id=uid
      and not exists(select 1 from iuran where user_id=uid and jenis='air' and periode>per);
  elsif p_aksi='pengeluaran' then
    insert into pengeluaran(id,tanggal,kategori,keterangan,jumlah)
    values(v,(d->>'tanggal')::date,d->>'kategori',d->>'keterangan',(d->>'jumlah')::bigint)
    on conflict(id) do update set tanggal=excluded.tanggal,kategori=excluded.kategori,keterangan=excluded.keterangan,jumlah=excluded.jumlah;
  elsif p_aksi='info' then
    insert into info(id,tanggal,kategori,judul,isi) values(v,(d->>'tanggal')::date,d->>'kategori',d->>'judul',d->>'isi')
    on conflict(id) do update set tanggal=excluded.tanggal,kategori=excluded.kategori,judul=excluded.judul,isi=excluded.isi;
  elsif p_aksi='tutup' then
    th:=(d->>'tahun')::int;
    if th>=extract(year from now() at time zone 'Asia/Jakarta') then raise exception 'Tahun berjalan belum bisa ditutup'; end if;
    if d->>'konfirmasi' is distinct from 'TUTUP '||th then raise exception 'Ketik TUTUP % untuk melanjutkan', th; end if;
    perform set_config('app.tutup','1',true);
    insert into arsip(tahun,bulan,tipe,blok,total)
      select th, to_char(tgl_kas(i),'YYYY-MM'), 'masuk', coalesce(left(x.username,1),'Lain'), sum(i.jumlah)
      from iuran i left join users x on x.id=i.user_id where i.lunas and extract(year from tgl_kas(i))=th group by 2,4;
    insert into arsip(tahun,bulan,tipe,total)
      select th, to_char(tanggal,'YYYY-MM'), 'keluar', sum(jumlah) from pengeluaran where extract(year from tanggal)=th group by 2;
    delete from iuran i where i.lunas and extract(year from tgl_kas(i))=th;
    delete from pengeluaran where extract(year from tanggal)=th;
    delete from riwayat where extract(year from waktu)<=th;
    insert into riwayat(oleh,aksi,tabel,rincian) values(me.username,'Tutup tahun','arsip',th::text);
  elsif p_aksi='hapus' and d->>'tabel' in('users','iuran','pengeluaran','info') then
    execute format('delete from %I where id=$1', d->>'tabel') using v;
  else raise exception 'Aksi tidak dikenal';
  end if;
end $$;

insert into users(username,pass_hash,role,nama)
values('BENDAHARA', extensions.crypt('GANTI_PASSWORD_BENDAHARA', extensions.gen_salt('bf')), 'bendahara', 'Bendahara RT');
