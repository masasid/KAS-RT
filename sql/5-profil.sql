create function app_profil(p_token uuid, d jsonb) returns void language plpgsql security definer set search_path=public,extensions as $$
declare u users:=app_me(p_token); begin
  if d ? 'password' then
    if length(d->>'password')<6 then raise exception 'Password baru minimal 6 karakter'; end if;
    update users set pass_hash=crypt(d->>'password',gen_salt('bf')) where id=u.id;
  else
    update users set penyewa_nama=d->>'penyewa_nama', alamat_asli=d->>'alamat_asli',
      jumlah_penghuni=nullif(d->>'jumlah_penghuni','')::int where id=u.id;
  end if;
end $$;

