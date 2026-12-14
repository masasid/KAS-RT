function form(title,fields,val,save){
  const d=$('#dlg');
  d.innerHTML=`<form><h2>${title}</h2>${fields.map(([n,l,t='text',o])=>{const v=esc(val[n]);
    return `<label>${l}${o?`<select name="${n}">${o.map(([k,x])=>`<option value="${k}" ${String(val[n])===String(k)?'selected':''}>${esc(x)}</option>`).join('')}</select>`
    :t==='area'?`<textarea name="${n}" rows="4">${v}</textarea>`:`<input name="${n}" type="${t}" value="${v}">`}</label>`}).join('')}
    <button class="b">Simpan</button> <button type="button" class="s">Batal</button></form>`;
  d.querySelector('.s').onclick=()=>d.close();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();
    try{await save(Object.fromEntries(new FormData(e.target)));d.close();load()}catch(x){alert(x.message)}};
  d.showModal();
}
const send=(aksi,d)=>rpc('app_admin',{p_token:token,p_aksi:aksi,d});
const edit=(t,r={})=>form(r.id?'Ubah data':'Tambah data',typeof F[t]==='function'?F[t]():F[t],
  {tanggal:today(),periode:bulan,lunas:false,...r,...(r.periode&&{periode:r.periode.slice(0,7)})},d=>send(t,{...d,id:r.id}));
const tools=(t,r)=>boleh(t)?btn('Ubah',()=>edit(t,r))+btn('Hapus',async()=>{if(confirm('Hapus data ini?')){await send('hapus',{tabel:t,id:r.id}).catch(e=>alert(e.message));load()}}):'';
const add=(t,l)=>boleh(t)?btn(l,()=>edit(t),'b'):'';
const none=h=>h||'<div class="card"><small>Belum ada data.</small></div>';
