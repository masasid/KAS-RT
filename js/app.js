const ICON={Dashboard:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',Pemasukan:'M4 21v-6h4v6zm6 0v-9h4v9zm6 0V9h4v12zM3 11l6-6 3 3 5-5h-3V1h7v7h-2V5l-7 7-3-3-4 4z',Pengeluaran:'M4 21V11h4v10zm6 0v-7h4v7zm6 0v-4h4v4zM3 4l1.5-1.5 5 4 3-2 6 5V7h2v7h-7v-2h3l-4-4-3 2z','Tutup tahun':'M3 4h18v5H3zm1 6h16v11H4zm5 3v2h6v-2z',Informasi:'M12 2a10 10 0 100 20 10 10 0 000-20zm-1.5 8h3v8h-3zm0-4h3v3h-3z',Profil:'M12 3a4.500 4.500 0 110 9 4.500 4.500 0 010-9zM3 21c0-10 18-10 18 0z'};
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function render(){
  acts=[];
  const logo='<svg viewBox="0 0 40 40" aria-label="Logo RT"><path d="M3 12c12 0 17 8 17 23C8 34 3 25 3 12z" fill="#2257d6"/><path d="M38 3c0 13-6 19-18 18C20 9 27 3 38 3zM37 21c-1 10-7 15-17 14 2-10 8-14 17-14z" fill="#4c93ff"/></svg>';
  $('#app').innerHTML=`<header>${page==='Dashboard'?logo+btn('<span style="font-size:24px">🔔</span>',()=>{page='Informasi';render()}):`<h1>${page}</h1><small>${esc(D.me.username)}</small>`}</header>${V[page]()}
  <nav>${Object.keys(ICON).map(p=>btn(svg(ICON[p])+p,()=>{page=p;blok='';render();scrollTo(0,0)},p===page?'on':'')).join('')}</nav>`;
  if($('#mode'))$('#mode').onchange=e=>{mode=e.target.value;render()};
  for(const [id,set] of [['#jns',v=>jns=v],['#sts',v=>sts=v],['#th',v=>thn=v]]) if($(id))$(id).onchange=e=>{set(e.target.value);render()};
  if($('#bln'))$('#bln').onchange=e=>{bulan=e.target.value||bulan;render()};
  const sl=$('.slider');
  if(sl)sl.onscroll=()=>document.querySelectorAll('.dots i').forEach((d,i)=>d.classList.toggle('on',i===Math.round(sl.scrollLeft/(sl.clientWidth+10))));
}
load();
