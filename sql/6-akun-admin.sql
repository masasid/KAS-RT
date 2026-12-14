-- Akun admin: GANTI password di bawah sebelum Run, jangan upload password asli ke GitHub
insert into users(username,pass_hash,role,nama)
values('ADMIN', extensions.crypt('GANTI_PASSWORD_ADMIN', extensions.gen_salt('bf')), 'admin', 'Ketua RT');
