# MONIQ

Dashboard MONIQ (HTML statis). Data dipisah dari tampilan supaya mudah diperbarui lewat GitHub.

## Struktur

| File | Isi |
|---|---|
| `index.html` | Tampilan & logika dashboard |
| `data/meta.js` | `const LATEST_UPDATE` – teks "Latest update" di header (ubah tiap update data) |
| `data/visit-detail.js` | `const D` – detail visit |
| `data/tnps.js` | `const T` – tNPS |
| `data/tnps-fixed-base.js` | `const F` – tNPS Fixed (base) |
| `data/momo.js` | `const K` – MOMO |
| `data/visit-jabar.js` | `const V` – Visit Jabar |
| `data/sales-halo.js` | `const H` – Sales Halo |
| `data/sales-indihome.js` | `const IH` – Sales IndiHome |
| `data/caps.js` | `const CP` – CAPS |
| `data/tnps-fixed.js` | `const TF` – tNPS Fixed |
| `data/followup-tnps.js` | `const FU` – Follow-up tNPS |

Setiap file data berisi satu baris `const NAMA={...};`. **Jangan ubah nama konstanta**, cukup ganti isinya.

## Cara update data

1. Buka file di folder `data/` di GitHub, klik ikon pensil (Edit) atau **Add file → Upload files** untuk menimpa file.
2. Commit ke branch `main`.
3. GitHub Actions otomatis mendeploy ulang dalam ±1 menit.

## Deploy ke GitHub Pages

1. Buat repository baru, upload seluruh isi folder ini (termasuk `.github` dan `.nojekyll`).
2. **Settings → Pages → Source: GitHub Actions**.
3. Push ke `main`; situs tersedia di `https://<username>.github.io/<nama-repo>/`.

## Jalankan lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Catatan: halaman memuat library SheetJS dari CDN (cdnjs), jadi butuh internet untuk fitur ekspor Excel.
