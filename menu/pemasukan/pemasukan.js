const jenis=['jenis','Jenis','',[['kas','Kas'],['air','Air'],['lain','Pemasukan lain / saldo awal']]];
F.iuran=()=>[['user_id','Warga','',[['','- bukan dari warga -'],...D.users.map(u=>[u.id,u.username+' '+u.nama])]],jenis,['periode','Bulan','month'],['jumlah','Jumlah','number'],['lunas','Status','',[['false','Belum bayar'],['true','Lunas']]],['jatuh_tempo','Jatuh tempo','date'],['keterangan','Keterangan'],['tgl_bayar','Tanggal bayar (kosong = hari ini)','date']];
Object.assign(V,{
 Pemasukan(){
  const R=D.rekap.filter(r=>inP(r.bulan));
  const blocks=`<div class="g">${[...'EFGH'].map(b=>{const t=`Blok ${b}<b>${rp(sum(R.filter(r=>r.blok===b)))}</b>`;
    return admin()?btn(t,()=>{blok=blok===b?'':b;render()},'tile in'):`<div class="tile in">${t}</div>`}).join('')}</div><h2>Uang diterima ${rp(sum(R))}</h2>`;
  if(!admin()) return pick()+blocks+tombol('Pemasukan',[['Rekap',[['Bulan','Blok','Jumlah'],...R.map(r=>[r.bulan,r.blok,Number(r.total)])]]]);
  const bills=D.iuran.filter(r=>inP(r.periode)&&(!blok||(r.username||'Lain')[0]===blok));
  const rows=D.users.filter(u=>!blok||u.username[0]===blok).map(u=>{
    const t=bills.filter(r=>r.user_id===u.id&&r.jenis===jns), paid=t.filter(r=>r.lunas), due=t.filter(r=>!r.lunas);
    return {u,paid:sum(paid),due:sum(due),st:!t.length?'Belum ada tagihan':due.length?'Belum bayar':'Sudah bayar'};
  }).filter(x=>sts==='semua'||x.st===sts);
  const opt=(v,list)=>list.map(([k,l])=>`<option value="${k}" ${k===v?'selected':''}>${l}</option>`).join('');
  const head=['Rumah','Nama','Status','Dibayar','Tunggakan'];
  const data=rows.map(x=>[x.u.username,x.u.nama||'',x.st,x.paid,x.due]);
  const trans=[['Bulan','Rumah','Jenis','Status','Jumlah'],...bills.map(r=>[r.periode.slice(0,7),r.username||'Lain',r.jenis,r.lunas?'Lunas':'Belum',Number(r.jumlah)])];
  return `${pick()}${blocks}<div class="bar">${add('iuran','Catat pemasukan')}${btn('Catat meter air',meter,'b')}${btn('Buat tagihan semua warga',()=>form('Tagihan massal',[['jenis','Jenis','',[['kas','Kas'],['air','Air']]],['periode','Bulan','month'],['jumlah','Jumlah per rumah','number'],['jatuh_tempo','Jatuh tempo','date']],{periode:bulan},d=>send('tagihan',d)),'b')}</div>
  <h2>Status bayar ${blok?'blok '+blok:'per rumah'}</h2><div class="bar"><select id="jns">${opt(jns,[['kas','Kas'],['air','Air']])}</select><select id="sts">${opt(sts,[['semua','Semua status'],['Sudah bayar','Sudah bayar'],['Belum bayar','Belum bayar'],['Belum ada tagihan','Belum ada tagihan']])}</select></div>
  <div class="card scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}<th></th></tr>${data.map((r,n)=>`<tr>${r.map((c,i)=>`<td>${i>2?rp(c):esc(c)}</td>`).join('')}<td>${rows[n].due?wa(rows[n].u.id):''}</td></tr>`).join('')||'<tr><td colspan="5">Tidak ada rumah yang cocok.</td></tr>'}</table></div>
  ${tombol('Pemasukan',[['Status '+jns,[head,...data]],['Transaksi',trans]])}
  <details><summary>Rincian transaksi (ubah atau tandai lunas)</summary>${none(bills.sort((x,y)=>x.lunas-y.lunas).map(bill).join(''))}</details>`;
 },
});
