function tombol(nama,sheets,judul){
  const label=judul||nama+' '+(mode==='tahun'?bulan.slice(0,4):bulan)+(blok&&nama==='Pemasukan'?' blok '+blok:'');
  return `<div class="bar">${btn('Export Excel',()=>{
    const wb=XLSX.utils.book_new();
    sheets.forEach(([n,rows])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),n));
    XLSX.writeFile(wb,label+'.xlsx')},'b')}${btn('Export PDF',()=>{
    $('#print').innerHTML=`<h1>${label}</h1>`+sheets.map(([n,rows])=>`<h2>${n}</h2><table>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(typeof c==='number'?rp(c):c)}</td>`).join('')}</tr>`).join('')}</table>`).join('');
    window.print()},'b')}</div>`;
}
