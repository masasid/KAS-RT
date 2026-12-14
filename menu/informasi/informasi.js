F.info=[['tanggal','Tanggal acara','date'],['kategori','Kategori','',['Jadwal ronda','Pertemuan warga','Kegiatan sosial','17 Agustus','Pengajian','Berita'].map(x=>[x,x])],['judul','Judul'],['isi','Isi informasi','area']];
Object.assign(V,{
 Informasi(){return `${add('info','Tambah informasi')}<p></p>${none(D.info.map(n=>news(n)).join(''))}`},
});
