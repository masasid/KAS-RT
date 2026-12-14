async function load(){
  if(!token) return login();
  try{D=await rpc('app_data',{p_token:token});render()}
  catch(e){alert(e.message);if(e.message.includes('Sesi'))out()}
}
function login(){
  $('#app').innerHTML=`<div class="hero"><b>Kas RT</b>Masuk dengan nomor rumah Anda</div>
  <form class="card"><label>Nomor rumah<input name="u" placeholder="H225" required></label>
  <label>Password<input name="p" type="password" required></label><button class="b">Masuk</button></form>`;
  $('form').onsubmit=async e=>{e.preventDefault();const f=e.target;
    try{const r=await rpc('app_login',{p_user:f.u.value.replace(/\s/g,''),p_pass:f.p.value.trim()});
      if(r.error) return alert(r.error);
      localStorage.setItem('rt',token=r.token);load()}catch(x){alert(x.message)}};
}
function out(){rpc('app_logout',{p_token:token}).catch(()=>{});localStorage.removeItem('rt');token=null;page='Dashboard';login()}
