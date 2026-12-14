create function app_admin(p_token uuid, p_aksi text, d jsonb) returns void language plpgsql security definer set search_path=public,extensions as $$
declare v uuid:=coalesce(nullif(d->>'id','')::uuid, gen_random_uuid()); hp text; begin
  if (app_me(p_token)).role<>'admin' then raise exception 'Khusus admin'; end if;
  if p_aksi='users' then
    if upper(d->>'username') !~ '^[EFGH][0-9]+$' then raise exception 'Nomor rumah harus seperti H225'; end if;
    if length(d->>'no_hp')<4 then raise exception 'No HP tidak valid'; end if;
    select no_hp into hp from users where id=v;
    insert into users(id,username,pass_hash,nama,no_hp) values(v,upper(d->>'username'),
      crypt(right(d->>'no_hp',4),gen_salt('bf')),d->>'nama',d->>'no_hp')
    on conflict(id) do update set username=excluded.username, nama=excluded.nama, no_hp=excluded.no_hp,
      pass_hash=case when hp is distinct from excluded.no_hp then excluded.pass_hash else users.pass_hash end,
      gagal=0, kunci_sampai=null;
  elsif p_aksi='iuran' then
    insert into iuran(id,user_id,jenis,periode,jumlah,lunas,jatuh_tempo,keterangan,paid_at)
    values(v,nullif(d->>'user_id','')::uuid,d->>'jenis',((d->>'periode')||'-01')::date,(d->>'jumlah')::bigint,
      (d->>'lunas')::boolean,nullif(d->>'jatuh_tempo','')::date,d->>'keterangan',case when (d->>'lunas')::boolean then now() end)
    on conflict(id) do update set user_id=excluded.user_id, jenis=excluded.jenis, periode=excluded.periode,
      jumlah=excluded.jumlah, lunas=excluded.lunas, jatuh_tempo=excluded.jatuh_tempo, keterangan=excluded.keterangan,
      paid_at=case when excluded.lunas then coalesce(iuran.paid_at,now()) end;
  elsif p_aksi='tagihan' then
    insert into iuran(user_id,jenis,periode,jumlah,jatuh_tempo)
    select id,d->>'jenis',((d->>'periode')||'-01')::date,(d->>'jumlah')::bigint,nullif(d->>'jatuh_tempo','')::date
    from users where role='warga' on conflict do nothing;
  elsif p_aksi='pengeluaran' then
    insert into pengeluaran(id,tanggal,kategori,keterangan,jumlah)
    values(v,(d->>'tanggal')::date,d->>'kategori',d->>'keterangan',(d->>'jumlah')::bigint)
    on conflict(id) do update set tanggal=excluded.tanggal,kategori=excluded.kategori,keterangan=excluded.keterangan,jumlah=excluded.jumlah;
  elsif p_aksi='info' then
    insert into info(id,tanggal,kategori,judul,isi) values(v,(d->>'tanggal')::date,d->>'kategori',d->>'judul',d->>'isi')
    on conflict(id) do update set tanggal=excluded.tanggal,kategori=excluded.kategori,judul=excluded.judul,isi=excluded.isi;
  elsif p_aksi='hapus' and d->>'tabel' in('users','iuran','pengeluaran','info') then
    execute format('delete from %I where id=$1', d->>'tabel') using v;
  else raise exception 'Aksi tidak dikenal';
  end if;
end $$;

