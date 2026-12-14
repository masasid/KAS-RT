const {URL_SB,KEY}=window.RT_CONFIG||{};

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const today=()=>new Date().toLocaleDateString('sv');
const tgl=d=>d?new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-';
const ts=r=>`<small>Diperbarui ${new Date(r.updated_at).toLocaleString('id-ID')}</small>`;
const sum=a=>a.reduce((t,r)=>t+Number(r.jumlah??r.total),0);
let token=localStorage.getItem('rt'), D, page='Dashboard', bulan=today().slice(0,7), mode='bulan', sts='semua', jns='kas', blok='', acts=[];

async function rpc(fn,body){
  const r=await fetch(`${URL_SB}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const t=await r.text(), j=t?JSON.parse(t):null;
  if(!r.ok) throw Error(j.message);
  return j;
}
const admin=()=>['admin','bendahara'].includes(D.me.role);
const ketua=()=>D.me.role==='admin';
const boleh=t=>ketua()||(admin()&&t!=='info'&&t!=='users');
const btn=(label,fn,cls='s')=>`<button class="${cls}" data-a="${acts.push(fn)-1}">${label}</button>`;
document.onclick=e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a]()};
const F={}, V={};
