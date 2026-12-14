create function app_me(p_token uuid) returns users language plpgsql security definer set search_path=public as $$
declare u users; begin
  select x.* into u from users x join sessions s on s.user_id=x.id where s.token=p_token and s.expires_at>now();
  if u.id is null then raise exception 'Sesi habis, silakan login lagi'; end if;
  return u;
end $$;
revoke execute on function app_me(uuid) from public, anon, authenticated;

create function app_login(p_user text, p_pass text) returns json language plpgsql security definer set search_path=public,extensions as $$
declare u users; t uuid; begin
  select * into u from users where username=upper(trim(p_user)) for update;
  if u.id is null then return json_build_object('error','Nomor rumah atau password salah'); end if;
  if u.kunci_sampai>now() then return json_build_object('error','Akun terkunci, coba 30 menit lagi'); end if;
  if u.pass_hash<>crypt(p_pass,u.pass_hash) then
    update users set gagal=case when gagal>=4 then 0 else gagal+1 end,
      kunci_sampai=case when gagal>=4 then now()+interval '30 minutes' end where id=u.id;
    return json_build_object('error','Nomor rumah atau password salah');
  end if;
  update users set gagal=0, kunci_sampai=null where id=u.id;
  insert into sessions(user_id) values(u.id) returning token into t;
  return json_build_object('token',t);
end $$;

create function app_logout(p_token uuid) returns void language sql security definer set search_path=public as
$$ delete from sessions where token=p_token $$;

