import fs from 'fs';
const {SUPABASE_URL:url='',SUPABASE_ANON_KEY:key=''}=process.env;
fs.mkdirSync('dist',{recursive:true});
for(const f of ['index.html','admin.html','style.css','js','img','audio'])if(fs.existsSync(f))fs.cpSync(f,'dist/'+f,{recursive:true});
fs.writeFileSync('dist/env.js','window.ENV='+JSON.stringify({url,key}));
if(!url||!key)console.warn('PERINGATAN: SUPABASE_URL / SUPABASE_ANON_KEY kosong');
const h='dist/index.html';fs.writeFileSync(h,fs.readFileSync(h,'utf8').replace('__SITE__',process.env.SITE_URL||''));
