F.pengeluaran=[['tanggal','Tanggal','date'],['kategori','Kategori','',['Konsumsi pertemuan','Aset / fasum','Dana sosial','Lainnya'].map(x=>[x,x])],['keterangan','Keterangan'],['jumlah','Jumlah','number']];
Object.assign(V,{
 Pengeluaran(){
  const K=D.pengeluaran.filter(r=>inP(r.tanggal));
  const rows=[['Tanggal','Kategori','Keterangan','Jumlah'],...K.map(r=>[r.tanggal,r.kategori,r.keterangan,Number(r.jumlah)]),['','','Total',sum(K)]];
  return `${pick()}<div class="card out">Total pengeluaran<h1>${rp(sum(K))}</h1></div><div class="bar">${add('pengeluaran','Catat pengeluaran')}</div>${tombol('Pengeluaran',[['Pengeluaran',rows]])}
  ${none(K.map(r=>`<div class="card"><div class="row"><div><b>${esc(r.keterangan)}</b><small>${esc(r.kategori)}, ${tgl(r.tanggal)}</small></div><b>${rp(r.jumlah)}</b></div>${r.arsip?'':ts(r)+tools('pengeluaran',r)}</div>`).join(''))}`;
 },
});
