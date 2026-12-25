import {db,$,el} from './db.js';
let rows=[];
const all=async t=>{let r=[];for(let i=0;;i+=500){const {data,error}=await db.from(t).select(t==='rsvps'?'name,status,guest_count,created_at':'id,guest_name,message,moderation_status').order('created_at',{ascending:false}).range(i,i+499);if(error)throw error;r.push(...data);if(data.length<500)return r}};
const shown=()=>rows.filter(r=>r.name.toLowerCase().includes($('#q').value.toLowerCase())&&(!$('#f').value||r.status===$('#f').value));
const draw=()=>$('#rows').replaceChildren(...shown().map(r=>{const tr=el('tr');tr.append(el('td',r.name),el('td',r.status),el('td',r.guest_count));return tr}));
async function refresh(){try{const ok=await db.rpc('is_admin');if(ok.error||!ok.data)throw Error('Akun ini bukan admin.');
 rows=await all('rsvps');const h=rows.filter(r=>r.status==='Hadir');
 $('#stats').textContent=`RSVP ${rows.length} · Hadir ${h.length} · Tidak hadir ${rows.length-h.length} · Estimasi tamu ${h.reduce((a,r)=>a+r.guest_count,0)}`;draw();
 $('#wl').replaceChildren(...(await all('wedding_wishes')).map(w=>{const d=el('article');d.append(el('h3',`${w.guest_name} (${w.moderation_status})`),el('p',w.message));
  [['approved','Setujui'],['rejected','Tolak']].forEach(([s,l])=>{const b=el('button',l);b.onclick=async()=>{const {error}=await db.from('wedding_wishes').update({moderation_status:s}).eq('id',w.id);error?$('#msg').textContent=error.message:refresh()};d.append(b)});return d}));
 $('#login').hidden=true;$('#dash').hidden=false;$('#msg').textContent=''}catch(e){$('#msg').textContent=e.message}}
if(!db)$('#msg').textContent='Supabase belum dikonfigurasi.';
else{$('#login').onsubmit=async e=>{e.preventDefault();const {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));error?$('#msg').textContent=error.message:refresh()};
 db.auth.getSession().then(r=>r.data.session&&refresh())}
$('#q').oninput=$('#f').onchange=draw;
$('#out').onclick=async()=>{await db.auth.signOut();location.reload()};
$('#csv').onclick=()=>{const q=v=>`"${String(v).replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')}"`;
 const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[['Nama','Status','Jumlah','Waktu'],...shown().map(r=>[r.name,r.status,r.guest_count,r.created_at])].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download='rsvp.csv';a.click()};
