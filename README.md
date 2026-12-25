# Undangan Soehendra & Rica Rismawati
1. Supabase: buat project, jalankan `supabase.sql` di SQL Editor (sekali).
2. Authentication: matikan pendaftaran publik, buat user admin, lalu `insert into admins values('<UID user>');`
3. Env: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (anon/publishable saja, JANGAN service_role).
4. Deploy (Vercel/Netlify): build `node build.mjs`, output `dist`.
5. Lokal: isi env, `node build.mjs && npx serve dist`.
- Tautan tamu: `/?to=Nama+Tamu`. Admin: `/admin.html`.
- Isi data di `js/config.js`; foto di `img/`, musik di `audio/`. Jika tanggal/nama diubah, ubah juga meta di `index.html` (dibaca crawler).
