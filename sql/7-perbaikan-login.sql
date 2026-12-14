-- Jalankan sekali di Supabase > SQL Editor
create or replace function rapikan_warga() returns trigger language plpgsql set search_path=public,extensions as $$
begin
  if new.role='warga' then
    new.username := upper(regexp_replace(new.username,'\s','','g'));
    new.no_hp := regexp_replace(new.no_hp,'\D','','g');
    if tg_op='INSERT' then new.pass_hash := crypt(right(new.no_hp,4),gen_salt('bf'));
    elsif new.no_hp is distinct from old.no_hp then new.pass_hash := crypt(right(new.no_hp,4),gen_salt('bf'));
    end if;
  end if;
  return new;
end $$;
drop trigger if exists t0 on users;
create trigger t0 before insert or update on users for each row execute function rapikan_warga();

-- Reset semua password warga ke 4 angka terakhir HP dan buka kunci
update users set username=upper(regexp_replace(username,'\s','','g')),
  no_hp=regexp_replace(no_hp,'\D','','g'),
  pass_hash=extensions.crypt(right(regexp_replace(no_hp,'\D','','g'),4),extensions.gen_salt('bf')),
  gagal=0, kunci_sampai=null
where role='warga';

-- Cek hasilnya
select username, no_hp, right(no_hp,4) as password_awal from users where role='warga';
