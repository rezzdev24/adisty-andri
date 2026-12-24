<<<<<<< HEAD
# Undangan Digital Andriansyah & Adisty

## 1. Folder project
Ekstrak `undangan-digital.zip`.

## 2. Jalankan di VS Code
File > Open Folder > pasang ekstensi **Live Server** > klik kanan `index.html` > Open with Live Server.

## 3. Hubungkan Supabase
1. Buat project di supabase.com.
2. SQL Editor, jalankan:
```sql
create table public.wishes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500),
  attendance text not null check (attendance in ('Hadir','Tidak hadir')),
  created_at timestamptz not null default now()
);
alter table public.wishes enable row level security;
grant select, insert on public.wishes to anon;
create policy "baca" on public.wishes for select to anon using (true);
create policy "kirim" on public.wishes for insert to anon with check (true);
```
3. Salin Project URL dan publishable/anon key ke `js/supabase.js`.

Siapa pun yang membuka web bisa membaca dan mengirim ucapan. Hapus spam lewat Table Editor.

## 4. Upload ke GitHub
Buat repository kosong, lalu di terminal folder project:
```bash
git init
git add .
git commit -m "Undangan digital"
git branch -M main
git remote add origin https://github.com/USERNAME/undangan-digital.git
git push -u origin main
```

## 5. Hosting di Vercel
vercel.com > Add New > Project > pilih repository > Framework Preset **Other**, tanpa build command > Deploy.
Setiap `git push` berikutnya otomatis ter-deploy.

## 6. Mengganti isi
- **Foto:** taruh di `assets/images/`, lalu ganti nama file di `index.html` (`groom`, `bride`, `g1`–`g6`). Foto latar `hero.svg` diganti di `style.css` (2 tempat). Kompres di bawah 500 KB.
- **Musik:** timpa `assets/music/wedding.mp3` (pakai lagu yang boleh Anda gunakan).
- **Nama, orang tua, alamat, rekening:** `index.html` (cari "Raka", "Alya", "R & A").
- **Tanggal/jam/lokasi:** ubah `CONFIG` di `js/script.js` DAN teks di `index.html`.

## 7. Link nama tamu
`https://nama-project.vercel.app/?to=Budi%20Santoso`
Spasi ditulis `%20` atau `+`, tanda `&` ditulis `%26`.
