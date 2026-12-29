# Jubelio E2E (Playwright)

Test otomatis Jubelio: **login** dan **membuat pesanan penjualan** sampai diproses.

| Test | Yang dilakukan & dicek |
|------|------------------------|
| `tests/login/login.setup.js` | Login pakai akun `.env`, sesi disimpan ke `.auth/user.json` untuk dipakai test lain |
| `tests/sales/create-order.spec.js` | Penjualan › Tambah Pesanan: pelanggan, lokasi, Vani1 (*Scan produk*) + Vani2 (tombol *Tambah Baru (Ctrl+i)*), Sudah Lunas, kurir → **Simpan** (No. Pesanan `SO-…` dibuat Jubelio) → tab **Siap Proses** → **Proses Pesanan** |

> ⚠️ Test membuat pesanan **sungguhan** di akun yang dipakai. Gunakan akun testing.

### Jubelio Store (modul terpisah)

Web lain, dengan link dan akun sendiri. Ikut jalan di `npm test`; sendirian: `npm test store`. Kalau `STORE_EMAIL` / `STORE_PASSWORD` di `.env` kosong, test Jubelio Store **di-skip** (alasannya tertulis di laporan), test lain tetap jalan.

| Test | Yang dilakukan & dicek |
|------|------------------------|
| `tests/store/store.setup.js` | Login lewat SSO Jubelio, buka toko `STORE_ENTRY` lalu pindah ke `STORE_NAME`, sesi disimpan ke `.auth/store.json` |
| `tests/store/1-create-product.spec.js` | Catalog › Unit › Add New: detail, gambar, ukuran paket → **Save** → cari produk di daftar. Nama produk unik tiap run (`Vani<tanggal jam>`) |
| `tests/store/2-fill-stock.spec.js` | Catalog › Stock › Location Stock: isi stok di **semua lokasi**, buka ulang halaman, pastikan tersimpan |
| `tests/store/3-create-order.spec.js` | Orders › Create Orders: produk tadi, penerima, kurir → **Save** → cari order di daftar |

> ⚠️ Test Jubelio Store membuat produk dan order **sungguhan** di toko `STORE_NAME`.

## Setup

Butuh **Node.js** (LTS). Laporan Allure memakai Allure 3, **tanpa Java**.

```bash
npm install
npx playwright install chromium
cp .env.example .env    # isi EMAIL dan PASSWORD (dan STORE_EMAIL, STORE_PASSWORD untuk Jubelio Store)
```

| `.env` | Artinya |
|--------|---------|
| `EMAIL`, `PASSWORD` | Akun login Jubelio |
| `CUSTOMER`, `LOCATION`, `PRODUCTS`, `COURIER` | Data pesanan (opsional, default: `BLANJA`, `Vani Room`, `Vani1,Vani2`, `JNE REG`) |
| `STORE_EMAIL`, `STORE_PASSWORD` | Akun login Jubelio Store |
| `STORE_URL`, `STORE_NAME` | Link dan nama toko Jubelio Store (opsional, default: staging, `Sweet Bite New`) |
| `STORE_ENTRY` | Toko yang dibuka dulu setelah login sebelum pindah ke `STORE_NAME` (opsional, default: `Store Dua`) |
| `STORE_CATEGORY`, `STORE_PRICE`, `STORE_STOCK` | Data produk Jubelio Store (opsional, default: `AKSESORIS`, `1000`, `10`) |

## Menjalankan

Rumusnya: **`npm test [modul] [mode]`**. Modul dan mode boleh dikosongkan.

| Perintah | Artinya |
|----------|---------|
| `npm test` | semua modul, browser kelihatan |
| `npm test headless` | semua modul, browser tidak kelihatan (lebih cepat; buat CI/Jenkins) |
| `npm test store` | modul `store` saja |
| `npm test store demo` | modul `store`, mode demo |
| `npm test sales store` | beberapa modul sekaligus |
| `npm test 2-fill-stock` | satu test saja (cukup sebagian nama file test-nya; kalau namanya cocok ke beberapa file, semuanya ikut jalan) |

**Modul** = nama folder di `tests/`. Folder baru di `tests/` langsung jadi modul baru, tidak perlu menambah apa-apa di `package.json`.

| Modul | Isi |
|-------|-----|
| `login` | login Jubelio |
| `sales` | buat pesanan penjualan → cek di Siap Proses |
| `store` | Jubelio Store: login, produk, stok, order (±1,5 menit) |

Setiap modul (kecuali `login`) otomatis login dulu. Kalau `STORE_EMAIL` / `STORE_PASSWORD` di `.env` kosong, modul `store` **di-skip** (alasannya tertulis di laporan), modul lain tetap jalan.

**Mode:**

| Mode | Artinya |
|------|---------|
| *(kosong)* | browser kelihatan |
| `headless` | browser tidak kelihatan, lebih cepat (buat CI/Jenkins, atau run sambil kerja yang lain) |
| `demo` | browser kelihatan + jeda 1 detik tiap aksi + kotak merah di elemen yang dipakai + hasil tiap test ditahan 3 detik |

```bash
npm run report            # laporan bawaan Playwright (screenshot & video setiap test, trace kalau gagal)
```

## Laporan Allure

Setiap `npm test` menghapus hasil lama, lalu mencatat hasil baru ke `allure-results/`.

```bash
npm run allure:serve      # buat laporan dan langsung buka di browser (Ctrl+C untuk menutup)
npm run allure:generate   # simpan laporan ke folder allure-report/
npm run allure:open       # buka laporan dari allure-report/
```

- Daftar test dikelompokkan **Jubelio › fitur › story** (diatur lewat `allure.epic/feature/story/severity` di awal setiap test dan `groupBy` di `allurerc.mjs`).
- Klik satu test → tab **Overview**: setiap `test.step` beserta screenshot-nya; tab **Attachments**: screenshot setiap step (`attachScreenshot` di `utils/report-helper.js`), screenshot akhir, dan **video** rekaman test.
- Laporan hanya menampilkan step bisnis (`detail: false` di `playwright.config.js`), bukan setiap klik internal.

## Struktur

```
tests/      APA yang dites — urutan langkah bisnis, tanpa locator
pages/      BAGAIMANA berinteraksi dengan halaman — locator di constructor + method per langkah
  LoginPage.js        halaman login
  SalesOrderPage.js   Penjualan › Transaksi Penjualan › Pesanan
  store/              halaman Jubelio Store: login, produk, stok, order
utils/
  element-helper.js      aksi dasar: click, sendKeys, typeKeys, check, getText (+ highlight). Kalau gagal → test merah
  ui-helper.js           gabungan aksi: pilih dropdown, cari, centang baris, tambah produk, simpan form, tutup popup
  action-highlighter.js  kotak merah (mode demo)
  env.js                 baca data test dari .env
  report-helper.js       attachScreenshot: tempel screenshot ke laporan
  bundle-cache.js        file aplikasi Jubelio di-download sekali per run, pelacak iklan diblok (supaya halaman bisa selesai loading)
  store-env.js           baca data test Jubelio Store dari .env
  store-state.js         oper data antar test Jubelio Store (link toko, nama produk)
allure-results/  (otomatis) catatan hasil run untuk laporan Allure
allurerc.mjs     pengaturan laporan Allure 3 (nama laporan, pengelompokan)
fixtures/   test-fixtures.js: setiap page otomatis menutup popup "Otorisasi Ulang Toko" dan membatalkan dialog hapus
scripts/    run.mjs: menjalankan `npm test [modul] [mode]`; login.mjs: login manual (cadangan kalau tidak mau simpan password di .env)
```

Lapisannya: **test → page → ui-helper → element-helper**. Test hanya memanggil method page; page memakai locator miliknya + helper; helper melakukan aksi ke elemen.

## Locator

Locator memakai **ciri unik** elemen, bukan posisi (full XPath `/html/body/div[2]/...` rusak kalau layout bergeser):

```js
this.txtInputPelanggan = page.locator('xpath=//input[@placeholder="Pilih Pelanggan"]');
this.btnSimpan         = page.locator('xpath=//button[normalize-space()="Simpan"]');
```

Hindari id acak (`mui-1216`), class hasil generate (`css-2l1pj`), dan `nth-child`. Cek locator di Chrome DevTools (tab Elements → Cmd/Ctrl+F), harus **1 of 1**. Untuk mencari locator dengan cepat: `npx playwright codegen https://v2.jubelio.com`.

## Catatan

- Test **menunggu kondisi** (elemen muncul, request selesai), bukan `waitForTimeout`.
- Saat menambah produk lewat *Tambah Baru (Ctrl+i)*, Jubelio mengirim beberapa request daftar produk sekaligus; kalau pencarian diketik terlalu cepat, hasilnya bisa tertimpa. Test menunggu semua request selesai dulu (`pickProduct` di `utils/ui-helper.js`).
- Jubelio Store: `npm test 1-create-product`, `npm test 2-fill-stock` dan `npm test 3-create-order` bisa dijalankan satu-satu, urutannya produk → stok → order.
- Jubelio Store: test memilih kurir **paling atas**, karena daftar kurir berubah-ubah (kadang TIKI, kadang JNE). Nomor HP dan email penerima memakai data dummy.
- Test tidak pernah menghapus data: kalau dialog hapus muncul, otomatis klik **Batal** dan test gagal.
