# PhyComic Studio (`phy.comic`)

Aplikasi pembuat komik & **Motion Comic** berbasis web (React + TypeScript + HTML5 Canvas) yang terinspirasi dari alur kerja **Comic Life 3**. Dirancang dengan ukuran kanvas default **9:16 (`1080×1920`)** yang siap untuk webcomic, Reels, Shorts, maupun komik cetak.

---

## Fitur Utama

### 1. Layout & Panel Bebas
- **16 Template Layout** siap pakai (*Classic 6-Panel*, *Hero Splash*, *Dynamic Action*, *Action Slant*, *Cinematic 3-Strip*, *Webtoon Drama 4*, *Diagonal Duel*, *Full + 2 Inset*, *Classic 9-Grid*, *Kanvas Bebas*, dll.).
- **Buat Grid Sendiri**: atur jumlah Kolom, Baris, dan Jarak (Gutter) untuk menambahkan grid baru di atas kanvas atau mengganti seluruh halaman, plus fitur **Bagi Panel (Kiri-Kanan / Atas-Bawah)**.
- **9 Bentuk Panel & Poligon Bebas**: Persegi, Lingkaran/Oval, Trapesium, Jajar Genjang, Segienam, Belah Ketupat, Bintang, Hati, serta **Tarik Sudut Panel** (poligon bebas dengan titik sudut yang bisa ditambah/geser).

### 2. Foto, Crop Presisi & Filter Komik
- **Drag & Drop Foto** langsung ke panel atau **pakai ulang gambar yang sudah ada di kanvas/proyek** untuk membuat panel close-up.
- **Crop & Zoom Resolusi Asli (20%–600%)**: geser foto (`Geser Foto` atau `Alt+Drag`), zoom dengan scroll mouse atau bar **Crop Foto** melayang, tanpa kompresi/downscale saat filter = *Original*.
- **6 Filter Foto-ke-Komik**: *Original*, *Comic Ink* (Sobel outline + posterize), *CMYK Halftone*, *Cel Posterize*, *Manga B&W*, dan *Retro Vintage* lengkap dengan *Intensity*, *Brightness*, dan *Contrast*.

### 3. Balon Kata Super Fleksibel
- **20 Preset Balon Visual** dengan thumbnail asli (*Speech*, *Translucent*, *Thought*, *Sketch Box*, *Splatter*, *Floating Text*, *Whisper*, *Exclamation*, *Exclamation 2*, *Rough*, *Rough 2*, *Robot*, *Buzz*, *TV*, *Bilingual Dialog*, *Char Intro Box*, *Vertical Pill*, dll.).
- **11 Stroke Brush Visual**: *Solid*, *Dashed*, *Dotted*, *Chalk*, *Charcoal*, *Heavy Brush*, *Hand Ink*, *Dry Brush*, *Splatter*, *Broken Ink*, *Comic Marker* + **Double Outline**.
- **Kontrol Bentuk & Ekor Lengkap**: Kelengkungan badan balon (`0%–100%`), Kepadatan & Kedalaman lekukan, *Variety*, Tipe Ekor (*Curved / Straight / Zigzag / Bubble Dots*), Lebar Ekor, **Multi-Tail (`+ Add Tail`)**, serta **titik merah lengkungan ekor** langsung di kanvas.
- **3 Pengaturan Transparansi Terpisah**: Transparansi Semua, Transparansi Balon & Garis Saja (font tetap), dan Transparansi Font Saja.
- **Subteks / Multi-Gaya** (mis. dialog + terjemahan atau judul karakter + deskripsi) dan **Warna / Gradien 2 Warna** untuk semua teks.

### 4. Efek Suara (SFX) & Galeri Styles `ABC`
- **42 Preset SFX** dalam 5 kategori (*Aksi*, *Gerak*, *Suasana*, *Komedi*, *Romansa*).
- **30 Preset Styles `ABC`** siap pakai 1-klik + fitur **Simpan Style Racikan Saya** (tersimpan di browser).
- **2 Mode Transformasi SFX**: **Resize Normal** (4 kotak putih) dan **Tarik Sudut Bebas / 4-Corner Warp** (4 titik merah perspektif tanpa terpotong).

### 5. Motion Comic (Animasi & Export Video)
- **11 Efek Gerakan**: *Pop-in*, *Fade*, *Slide*, *Impact Stamp*, *Shake*, *Float*, *Pulse*, *Ken Burns Zoom In/Out* (foto panel), dan *Typewriter* (ketikan huruf pada balon).
- **1-Klik `Auto-Animasi Semua Elemen`**, tombol **Play / Stop** real-time di kanvas, serta **Export Video `.webm`** langsung dari browser.

### 6. Produktivitas, Simpan/Buka & Import `.comiclife`
- **Double-Klik Edit Teks** langsung di kanvas, **Auto-Save** otomatis ke `localStorage`, **Undo / Redo**, dan **Multi-Halaman** dengan *live thumbnail*.
- **Simpan & Buka** proyek (`.phycomic.json`), **Export PNG (2x)**, **Cetak / PDF**, serta **Import file `.comiclife`** (membaca arsip TAR + `index.xml.gz` + decoder `.tiff` bawaan).

---

## Shortcut Keyboard

| Shortcut | Fungsi |
| :--- | :--- |
| `Double-klik` teks/balon | Edit teks langsung di kanvas |
| `Ctrl + Z` / `Ctrl + Y` | Undo / Redo |
| `Ctrl + D` | Duplikat elemen terpilih |
| `Delete` / `Backspace` | Hapus elemen terpilih |
| `Panah` / `Shift + Panah` | Geser elemen `1px` / `10px` |
| `Space` | Play / Stop preview animasi |
| `Alt + Drag` / `Alt + Scroll` | Geser & zoom foto di dalam panel |
| `Esc` | Batal pilih / hentikan preview |

---

## Menjalankan Secara Lokal

Prasyarat: **Node.js 18+**

```bash
# Install dependensi
npm install

# Jalankan server pengembangan
npm run dev

# Build produksi
npm run build
```

Buka `http://localhost:5173/` di browser Anda.

---

## Struktur Proyek

```text
src/
├── components/
│   ├── inspector/        # GraphicTab, TextTab, MetricsTab, AnimationTab, PageFilterTab
│   ├── sidebar/          # BalloonThumb, PageThumbnail (memoized)
│   ├── ComicCanvas.tsx   # Kanvas interaktif, drag/resize/warp, inline text edit
│   ├── TopToolbar.tsx    # Toolbar utama, Play/Stop, ukuran kanvas, export
│   ├── LeftSidebar.tsx   # Tab Layout, Balon, SFX, Styles, Halaman
│   └── InspectorPanel.tsx
├── data/                 # layouts, balloonCatalog, balloonFactory, sfxPresets, letteringStyles
├── hooks/                # useComicProject (state, undo/redo, auto-save)
├── types/                # Definisi tipe data komik & animasi
└── utils/                # renderPage, balloonGeometry, canvasOverlays, animationEngine, imageFilters, comiclifeImporter, projectIO
```
