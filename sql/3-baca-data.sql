create function app_data(p_token uuid) returns json language plpgsql security definer set search_path=public as $$
declare u users:=app_me(p_token); a boolean; begin
  a := u.role='admin';
  return json_build_object(
   'me', to_jsonb(u)-'pass_hash',
   'users', (select coalesce(json_agg(to_jsonb(x)-'pass_hash' order by username),'[]') from users x where a and role='warga'),
   'iuran', (select coalesce(json_agg(q order by periode desc, username),'[]') from
       (select i.*, x.username, x.nama from iuran i left join users x on x.id=i.user_id where a or i.user_id=u.id) q),
   'rekap', (select coalesce(json_agg(q),'[]') from
       (select to_char(i.periode,'YYYY-MM') bulan, coalesce(left(x.username,1),'Lain') blok, sum(i.jumlah) total
        from iuran i left join users x on x.id=i.user_id where i.lunas group by 1,2) q),
   'pengeluaran', (select coalesce(json_agg(p order by tanggal desc),'[]') from pengeluaran p),
   'info', (select coalesce(json_agg(n order by tanggal desc),'[]') from info n));
end $$;

