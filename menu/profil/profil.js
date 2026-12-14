F.users=[['username','Nomor rumah (H225)'],['nama','Nama'],['no_hp','No HP (4 angka terakhir = password)','tel']];
Object.assign(V,{
 Profil(){
  const m=D.me, self=d=>rpc('app_profil',{p_token:token,d});
  return `<div class="card"><h1>${esc(m.nama)}</h1><small>${esc(m.username)}, ${m.role}. HP ${esc(m.no_hp||'-')}</small></div>
  ${admin()?'':`<div class="card"><b>Data pengontrak</b><div>Nama: ${esc(m.penyewa_nama||'-')}<br>Alamat asli: ${esc(m.alamat_asli||'-')}<br>Jumlah penghuni: ${m.jumlah_penghuni??'-'}</div>
  ${btn('Ubah data pengontrak',()=>form('Data pengontrak',[['penyewa_nama','Nama pengontrak'],['alamat_asli','Alamat asli','area'],['jumlah_penghuni','Jumlah penghuni','number']],m,self))}</div>`}
  ${btn('Ganti password',()=>form('Ganti password',[['password','Password baru (min. 6)','password']],{},self))} ${btn('Keluar',out,'b')}
  ${admin()?`<details><summary>Riwayat perubahan (100 terakhir)</summary>${none(D.riwayat.map(h=>`<div class="card"><b>${esc(h.aksi)} ${esc(h.tabel)}</b><div>${esc(h.rincian)}</div><small>${esc(h.oleh)}, ${new Date(h.waktu).toLocaleString('id-ID')}</small></div>`).join(''))}</details>`:''}
  ${ketua()?`<h2>Akun warga</h2>${add('users','Tambah warga')}<p></p>${none(D.users.map(u=>`<div class="card"><b>${esc(u.username)} ${esc(u.nama)}</b><small>HP ${esc(u.no_hp)}</small>
  ${u.penyewa_nama?`<div>Dikontrak: ${esc(u.penyewa_nama)}, ${u.jumlah_penghuni??'?'} orang. Asal: ${esc(u.alamat_asli)}</div>`:''}${ts(u)}${tools('users',u)}</div>`).join(''))}`:''}`;
 }
});
