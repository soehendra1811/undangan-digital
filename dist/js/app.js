import {C} from './config.js';
import {db,$,el} from './db.js';
const couple=`${C.groom.name} & ${C.bride.name}`;
document.querySelectorAll('[data-c]').forEach(n=>n.textContent=n.dataset.c.split('.').reduce((o,k)=>o[k],C));
$('#guest').textContent=(new URLSearchParams(location.search).get('to')||'Tamu Undangan').slice(0,60);
C.story.forEach(([y,t])=>{const li=el('li');li.append(el('h3',y),el('p',t||'Cerita menyusul.'));$('#story ol').append(li)});
C.events.forEach(([n,t])=>{const d=el('article');d.append(el('h3',n),el('p',C.date),el('p',t));$('#events').append(d)});
function tick(){let s=Math.max(0,Math.floor((new Date(C.start)-Date.now())/1000));
 const v=[[s/86400,'Hari'],[s/3600%24,'Jam'],[s/60%60,'Menit'],[s%60,'Detik']];
 $('#count').replaceChildren(...v.map(([n,l])=>{const d=el('div');d.append(el('b',Math.floor(n)),el('span',l));return d}))}
tick();setInterval(tick,1000);
$('#ics').onclick=()=>{const f=d=>new Date(d).toISOString().replace(/[-:]|\.\d{3}/g,'');
 const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//undangan//ID','BEGIN:VEVENT','UID:sr-20270702@undangan','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(C.start),'DTEND:'+f(C.end),'SUMMARY:Pernikahan '+couple,'LOCATION:'+C.venue,'END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=el('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='pernikahan.ics';a.click()};

const box=$('#light');
if(C.photos.length)C.photos.forEach(p=>{const b=el('button'),i=el('img');Object.assign(i,{src:p.src,alt:p.alt,width:p.w,height:p.h,loading:'lazy'});b.append(i);b.onclick=()=>{$('#light img').src=p.src;$('#light img').alt=p.alt;box.showModal()};$('#photos').append(b)});
else $('#photos').replaceWith(el('p','Foto kami segera hadir.'));
box.onclick=()=>box.close();
C.gifts.forEach(g=>{const d=el('article',null,'bank'),i=el('img'),b=el('button','Salin nomor','btn');
 // logo resmi (opsional): isi g.logo di config.js, otomatis tampil hitam putih
 Object.assign(i,{src:g.logo||'img/amplop.svg',alt:'',width:56,height:56});if(g.logo)i.className='logo';
 b.setAttribute('aria-label','Salin nomor rekening '+g.bank);
 b.onclick=()=>navigator.clipboard.writeText(g.number).then(()=>b.textContent='Tersalin ✓',()=>b.textContent='Salin manual');
 d.append(i,el('h3',g.bank),el('p',g.number,'norek'),el('p','a.n. '+g.holder),b);$('#gifts').append(d)});
if(!C.gifts.length)$('#gifts').append(el('p','Doa restu Anda adalah hadiah terindah. Informasi hadiah akan ditambahkan.'));

const audio=C.music?new Audio(C.music):null,ctl=$('#music');
const store=(k,v)=>{try{return v===undefined?sessionStorage[k]:(sessionStorage[k]=v)}catch{}};
const paint=()=>{$('#play').textContent=audio.paused?'▶ Musik':'❚❚ Jeda';$('#mute').textContent=audio.muted?'Bunyikan':'Bisukan'};
if(audio){audio.loop=true;audio.volume=.35;audio.muted=store('muted')==='1';audio.onplay=audio.onpause=audio.onvolumechange=paint;
 $('#play').onclick=()=>{const p=audio.paused;store('music',p?'on':'off');p?audio.play().catch(paint):audio.pause()};
 $('#mute').onclick=()=>{audio.muted=!audio.muted;store('muted',audio.muted?'1':'0')}}
$('#open').onclick=()=>{$('#cover').hidden=true;document.body.classList.remove('locked');$('main').inert=false;$('#hero').focus();
 if(audio){ctl.hidden=false;paint();if(store('music')!=='off')audio.play().catch(paint)}};

const ids={};
// id tetap untuk isian yang sama, sehingga kirim ulang tidak menggandakan data
const idFor=(k,v)=>ids[k]?.v===v?ids[k].id:(ids[k]={v,id:crypto.randomUUID()}).id;
function handle(form,fn){form.onsubmit=async ev=>{ev.preventDefault();const b=form.querySelector('button'),out=form.querySelector('output');
 const d=Object.fromEntries(new FormData(form));b.disabled=true;out.textContent='Mengirim…';
 try{if(!db)throw Error('Layanan belum dikonfigurasi.');await fn(d,out)}
 catch(e){out.textContent='Gagal mengirim: '+e.message}b.disabled=false}}
const rpc=async(n,a)=>{const {error}=await db.rpc(n,a);if(error)throw error};
handle($('#rsvp form'),async(d,out)=>{const name=d.name.trim(),n=d.status==='Hadir'?+d.count:0;
 await rpc('submit_rsvp',{p_id:idFor('r',JSON.stringify([name,d.status,n])),p_name:name,p_status:d.status,p_count:n});
 const url=`https://wa.me/${C.wa}?text=`+encodeURIComponent(`Assalamu'alaikum.\n\nSaya ${name} ingin mengonfirmasi kehadiran dalam acara pernikahan ${couple}.\n\nStatus Kehadiran: ${d.status}\nJumlah Tamu: ${n}\n\nTerima kasih.`);
 const a=el('a','Buka WhatsApp','btn');a.href=url;a.target='_blank';a.rel='noopener';
 out.replaceChildren(el('p','RSVP tersimpan. Tekan tombol di bawah, lalu tekan Kirim di WhatsApp.'),a);
 window.open(url,'_blank','noopener')});
handle($('#wishes form'),async(d,out)=>{await rpc('submit_wish',{p_id:idFor('w',d.name+d.message),p_name:d.name,p_message:d.message,p_trap:d.website});
 out.textContent='Terima kasih. Ucapan tampil setelah disetujui.';$('#wishes form').reset()});
let from=0;
async function load(){if(!db)return;const {data,error}=await db.from('wedding_wishes').select('id,guest_name,message,created_at').eq('moderation_status','approved').order('created_at',{ascending:false}).range(from,from+5);
 if(error){$('#more').hidden=false;$('#more').textContent='Gagal memuat, coba lagi';return}
 data.forEach(w=>{const d=el('article');d.append(el('h3',w.guest_name),el('p',w.message),el('small',new Date(w.created_at).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'long'})));$('#list').append(d)});
 from+=data.length;$('#more').textContent='Muat lagi';$('#more').hidden=data.length<6}
$('#more').onclick=load;load();
