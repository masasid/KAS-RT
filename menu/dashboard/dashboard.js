Object.assign(V,{
 Dashboard(){
  const R=D.rekap, K=D.pengeluaran;
  const masuk=sum(R.filter(r=>r.bulan===bulan)), keluar=sum(K.filter(r=>r.tanggal.startsWith(bulan)));
  const awal=sum(R.filter(r=>r.bulan<bulan))-sum(K.filter(r=>r.tanggal.slice(0,7)<bulan));
  const go=p=>()=>{page=p;render();scrollTo(0,0)};
  const io=(c,i,l,v)=>`<div class="io"><span class="dot ${c}">${i}</span><div>${l}<br><strong>${rp(v)}</strong></div></div>`;
  const news=D.info.slice(0,3);
  const slides=(news.length?news:[{judul:'Selamat datang di web RT',isi:'Informasi kegiatan warga akan tampil di sini.'}]).map(n=>`<div class="card"><div class="t"><span class="pill">📣 ${esc(n.kategori||'Berita terbaru')}</span><b>${esc(n.judul)}</b><div class="clip">${esc(n.isi)}</div>${btn('Baca selengkapnya →',go('Informasi'),'b')}</div>
   <svg width="80" viewBox="0 0 80 100" aria-hidden="true"><rect x="8" y="10" width="64" height="84" rx="8" fill="#2f6fe8"/><rect x="14" y="18" width="52" height="70" rx="4" fill="#fff"/><path d="M20 34l4 4 7-8M20 52l4 4 7-8M20 70l4 4 7-8" stroke="#3cc47c" stroke-width="3" fill="none"/><path d="M37 35h22M37 53h22M37 71h22" stroke="#c5d4f5" stroke-width="4"/><rect x="28" y="4" width="24" height="12" rx="5" fill="#94a9d8"/></svg></div>`).join('');
  const remind=(j,icon,nama)=>{const d=D.iuran.filter(r=>r.jenis===j&&!r.lunas).sort((a,b)=>(a.jatuh_tempo||'9').localeCompare(b.jatuh_tempo||'9'));
   const t=d[0]?.jatuh_tempo, h=t?Math.round((new Date(t)-new Date(today()))/864e5):null;
   const info=!d.length?'Tidak ada tagihan tertunggak':admin()?`${d.length} tagihan belum dibayar`:h===null?'Belum dibayar':h<0?`Terlambat ${-h} hari`:h?`Jatuh tempo ${h} hari lagi`:'Jatuh tempo hari ini';
   return `<div class="card rem"><span style="font-size:34px">${icon}</span><div><b>Pembayaran ${nama}</b><br>${info}<small>${d.length?tgl(t)+', '+rp(sum(d)):'Terima kasih'}</small></div>${btn('Lihat detail',go('Tagihan '+j),'b')}</div>`};
  return `${admin()&&localStorage.getItem('rt_backup')!==today().slice(0,7)?`<div class="card warn">Belum ada backup bulan ini. ${btn('Backup sekarang',()=>{backup();render()})}</div>`:''}<div class="hero">Saldo kas RT<b>${rp(sum(R)-sum(K))}</b>
  <svg class="wal" viewBox="0 0 100 80" aria-hidden="true"><circle cx="58" cy="22" r="20" fill="#ffc933"/><text x="58" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Rp</text><rect x="12" y="30" width="72" height="46" rx="10" fill="#6ea8ff"/><rect x="60" y="43" width="32" height="20" rx="8" fill="#123c9c"/><circle cx="70" cy="53" r="4" fill="#fff"/></svg>
  <div class="g">${io('','↑','Pemasukan',masuk)}${io('r','↓','Pengeluaran',keluar)}</div></div>
  <div class="slider">${slides}</div><div class="dots">${[...Array(news.length||1)].map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>
  <div class="card"><div class="row"><h1>📊 Rekap</h1><input id="bln" type="month" value="${bulan}"></div><p></p>
  <div class="g" style="grid-template-columns:repeat(3,1fr)">${[['','u','👛','Saldo awal',awal],['in','','↑','Total pemasukan',masuk],['out','r','↓','Total pengeluaran',keluar]].map(([c,k,i,l,v])=>`<div class="tile ${c}"><span class="dot ${k}">${i}</span><small>${l}</small><b>${rp(v)}</b></div>`).join('')}</div></div>
  ${remind('air','💧','air')}${remind('kas','💰','kas')}`;
 },
 'Tagihan air'(){return none(D.iuran.filter(r=>r.jenis==='air').map(bill).join(''))},
 'Tagihan kas'(){return none(D.iuran.filter(r=>r.jenis==='kas').map(bill).join(''))},
});
