# Bongkar — desktop archive extractor

## Preflight (wajib, otomatis — sebelum edit/build apa pun)
- [ ] Baca `AGENTS.md` proyek ini + file ini dengan tool baca di awal sesi (jangan mengandalkan konteks suntikan/ringkasan sesi lalu).
- [ ] Tulis satu baris preflight: goal tugas, definisi selesai, cara correctness diperiksa.
- [ ] Map area yang terdampak dari source (caller, komponen, token, source framework); ukur (piksel/source) sebelum mengklaim perilaku — jangan menebak dari screenshot/memory.
- [ ] Pekerjaan non-trivial: restate goal + rencana sederhana, tunggu konfirmasi user. Instruksi ambigu → satu pertanyaan spesifik, pertahankan aslinya.
- [ ] Placement gate per elemen: job / hierarchy / deletion test + preseden incumbent.
- Selama eksekusi: kriteria beku hanya berubah lewat konfirmasi; decision log satu baris di file yang sama; verifikasi detail (crop/piksel + collateral) sebelum klaim selesai; launch verifikasi via bundle `open -a Bongkar`.

## Goal
App desktop macOS (Blood + BloodHeroUI) untuk membuka arsip: zip, tar, tar.gz/tgz, .gz (native Blood), rar, 7z (fallback bsdtar).

## Done criteria (v1) — SUPERSEDED
> Superseded oleh V2 UX redesign di bawah (pergeseran scope lewat konfirmasi user, 2026-12-27; tercatat di entri V2). Blok ini dipertahankan sebagai riwayat. Kriteria interaksi v1 (drop zone + daftar antrean + field password selalu ada) TIDAK lagi aktif — yang aktif adalah V2 preview-first + packer. Kriteria teknis di bawah (ekstraksi benar, zip-slip ditolak, zip terenkripsi via bsdtar, format di luar scope eksplisit unsupported) tetap berlaku.
- App jalan sebagai binary native macOS; window dengan drop zone, daftar antrean, field password, tombol Extract.
- Sampel zip, tar.gz, rar, 7z terekstrak benar dan isinya terverifikasi byte-for-byte.
- Arsip dengan path traversal (zip-slip) ditolak, tidak menulis di luar folder tujuan.
- Zip terenkripsi: native menolak; dengan password dialihkan ke bsdtar.
- Format di luar scope (bz2/zstd/split) ditandai unsupported secara eksplisit.

## Decisions (locked)
- Nama produk: Bongkar (`/Volumes/data/Project/bongkar`), platform v1: macOS dulu.
- Mesin: hybrid — native Blood (`zip`, `tar`, `std.compress.gzip`) untuk zip/tar/tar.gz/.gz; `/usr/bin/bsdtar` (libarchive) untuk rar/7z dan zip terenkripsi.
- UI: BloodHeroUI di atas paket `ui` resmi.
- Tujuan default: folder di samping arsip bernama stem arsip; anti-duplikat dengan akhiran -2, -3, ... (tidak menimpa).
- Satu field password untuk item yang butuh; antrean multi-file diproses berurutan.

## Decision log
- 2026-12-27: nama Bongkar; macOS v1. Awalnya native-only, direvisi user: hybrid native+bsdtar (user mengoreksi pilihan "bsdtar semua").
- 2026-12-27: rar/7z wajib di v1 (keputusan user), sehingga bsdtar fallback terkunci.
- 2026-12-27: drag&drop/file-dialog tidak didukung `ui` 0.0.23 (tidak ada EV_DROP/open-panel) -> v1 pakai input path + Add; revisit saat host mendukung.
- 2026-12-27: UI memakai pola free-fn `ui.app.run` (on boleh `needs`) karena impl trait `ui.App` harus murni.
- 2026-12-27: selftest lulus semua kasus (zip/tar/tar.gz/gz/7z/rar/encrypted/zip-slip) via program `bongkar.selftest.main`.

## V2 UX redesign (2026-12-27)
- Kritik user: v1 slop, UI/UX asal jadi. Model interaksi terkunci: **preview lalu ekstrak** (Keka/The Unarchiver), bukan drop-and-go dan bukan antrean batch.
- Temuan: `ui` 0.0.23 tidak punya drag&drop file, NSOpenPanel, maupun handler openFiles Apple Events. Entry realistis: (a) FFI shim ObjC sendiri, (b) argv CLI + Finder Quick Action, (c) input path yang dipoles.
- 2026-12-27: FFI shim drag&drop+NSOpenPanel terbukti (drop_mac.m, category NSView, poll+drain di on). Entry utama sekarang drop zone.
- 2026-12-27: v2 preview-first dibangun: list_entries (native zip/tar/gzip + bsdtar -t), password progresif + Unlock, destination editable, Extract pending, Done (Reveal/again), Failed (Try again). Selftest 18/18 PASS termasuk listing.
- 2026-12-27: redesign visual v2.1 (world-class pass): full-bleed window 620x500 (bukan card melayang), header rapat + status bar, dropzone memenuhi sisa ruang fase kosong, paste-path diturunkan jadi baris kecil, daftar isi panel scroll internal 168px, judul tidak tertutup traffic-light. Shim menargetkan window utama terbesar (host punya window pembantu lain).
- 2026-12-27: perbaikan dari screenshot user: password progresif (affordance "Add password", field hanya bila encrypted/dibuka/salah password), total jujur ("N items" bila ukuran tak diketahui), tinggi panel isi dinamis agar Extract selalu terlihat, status drop-ready sejak frame pertama. Tagline: "Drop it. Peek inside. Done."
- 2026-12-27: scope produk diputuskan user: extractor-first + zipper via drop (bukan tab). Drop arsip -> preview/Extract; drop file/folder -> Pack (nama, format ZIP/TAR.GZ/7Z segmented, Save in, Create). Mesin: native zip writer + tar writer+gzip; 7Z via bsdtar create. Selftest 22/22 PASS termasuk create+readback ketiga format.
- 2026-12-27: tema mengikuti sistem (AppleInterfaceStyle via shim, fallback effectiveAppearance) saat launch + live-switch lewat Poll; override BONGKAR_THEME=dark|light mengunci tema.
- 2026-12-27: Bongkar.app bundle (make-app.sh -> ~/Applications) + FFI shim openURLs/openFiles (delegate patch) + AppleEvent handler + kickstart Poll via Runner loop kustom (salinan run() + begin_on_any). Default handler macOS diganti dari The Unarchiver ke Bongkar untuk zip/rar/7z/tar/gz via duti. UTI 7z yang benar: org.7-zip.7-zip-archive.
- 2026-12-27: Bongkar jadi default handler macOS (zip/rar/7z/tar/gz/tar.gz via duti, terverifikasi `open` tanpa -a membuka preview). .tgz masih The Unarchiver: LS me-resolve ekstensinya ke dynamic UTI yang tidak bisa di-set via duti (error -50) meski UTI ekspor com.bongkar.tgz-archive sudah dideklarasikan dan jadi default untuk UTI itu.
- 2026-12-27: tombol "Add password" dihapus (aneh secara UX). Password kini murni kontekstual: muncul hanya bila terdeteksi terenkripsi (probe zip / listing rar-7z kosong) atau setelah Extract gagal karena passphrase. Destinasi: baris ramah "folder > stem" + Change... (panel direktori native), bukan field path absolut; Extract meng-uniquify tujuan.
- 2026-12-27: bug unlock terenkripsi diperbaiki: list_entries ZIP kini fallback bsdtar bila terdeteksi terenkripsi (nama AES-zip terbaca tanpa password, data tetap butuh password saat Extract). Password ter-masking di lapisan model (framework tak punya secure field) + toggle reveal; feedback salah password menempel di field. Selftest 23/23 PASS.
- Known issue (minor, diterima user): kursor hover tidak berubah jadi pointer di atas tombol — framework Blood 0.0.23 tidak memanggil Window.set_cursor pada hover. Perbaikan mungkin: dari loop Runner, set cursor dari draft.hovered() via WindowSlot.sh.
- 2026-12-27: migrasi ke ui.kit dibatalkan di tengah jalan (belum splice) setelah user menunjukkan docs HeroUI yang bagus — masalahnya pemakaian kita (bg pekat, field Md raksasa), bukan framework-nya. Diperbaiki di dalam HeroUI: bg dark dilunakkan (L0.17), field kompak kustom 32px radius 8, border fokus netral.
- 2026-12-27: migrasi ui.kit DIBATALKAN atas feedback user (versi HeroUI sebelumnya sudah bagus). UI dikembalikan ke BloodHeroUI (keadaan sebelum migrasi) + perbaikan yang lahir setelahnya: dest row ramah, password kontekstual+masking, human_error, panel capped+spacer pin, ext tiles, count_noun, caret netral, bg dark dilunakkan. Window fixed 580 (resize runtime tidak andal di host).
- 2026-12-27: UI dipulihkan ke BloodHeroUI (migrasi kit dibatalkan atas feedback user); perbaikan yang dipertahankan: dest row ramah + Change panel, password masking+kontekstual, human_error, panel capped+spacer pin di window fixed 580, ext tiles, count_noun, caret netral, bg dark L0.17.
- 2026-12-27: pass "kerjakan dulu": fill field solid opaque t.field, border netral alpha .08 rest / .12 fokus (lum terukur 76-88, turun dari 114), tombol Add custom 28pt (pola toggle mata). Sisa belum beres: specks ring di sudut field (mekanisme belum terbukti; opsi uji focus_for terpisah), fill hanya Δlum 6 dari bg sehingga border yang menandai field.
- 2026-12-27: nama aplikasi di menu/Dock diperbaiki: executable bundle diganti nama bongkar-desktop -> Bongkar (+CFBundleExecutable). Terverifikasi: owner=Bongkar title=Bongkar, menu bar menampilkan "Bongkar". Title jendela sendiri memang sudah "Bongkar" dari run_app.
- 2026-12-27: preflight otomatis dipasang permanen (AGENTS.md proyek + checklist di atas file ini) atas instruksi user: baca file aturan dengan tool di awal sesi, satu baris goal/done/cara-periksa, map+ukur sebelum ubah, konfirmasi untuk kerja non-trivial, placement gate, verifikasi detail sebelum klaim selesai.
- 2026-12-27: layout diperbaiki: window fixed 580 (resize runtime host tidak andal), panel isi dibatasi+scroll internal, aksi utama selalu terlihat di footer. Dynamic height dihapus.
- 2026-12-27: arah desain dikunci user: Keka / macOS native utility. Header brand dihapus (titlebar = satu-satunya chrome), body mulai di bawah titlebar, window fixed 500, panel isi capped+scroll internal, aksi ter-pin di footer, single-instance (lock file + pending drain di Poll) agar Open With kedua memakai jendela yang sama.
- 2026-12-27: ring fokus slab yang keras diatasi dengan clip_children pada wrapper field (ring outset terpotong di batas container; caret+typing tetap native). Field lain (paste/pack name) diperlakukan sama. Tanpa fork framework.
- 2026-12-27: field dibangun ulang sesuai pengukuran: FieldSpec.h = total tinggi (28), pad.y=5 di dalamnya -> content-box/caret 18pt (terukur piksel: field 56px @2x, caret 36px). Border netral foreground alpha .15 rest / .28 fokus (bukan aksen). Password dibatasi 320px, toggle mata custom 28px. Percobaan spec=18 salah total dan dikoreksi setelah pengukuran screenshot.
- 2026-12-27: kontrol field custom sendiri (bongkar_field): chrome panel 28pt (fill solid t.field, border alpha .12 statis, radius 6) + editor framework transparan h18 tanpa focus_for di mana pun -> ring framework tidak pernah digambar; specks sudut terukur 0 piksel terang di luar field. Caret inti terang terukur 20px @2x. Pola mengikuti hero input_group/OTP. Sisa verifikasi manual user: klik-untuk-fokus + mengetik (klik sintetis agent terhalang Accessibility).
- 2026-12-27: semua kontrol disatukan 28pt: bongkar_button custom (Primary/Secondary/Tertiary, radius 8) menggantikan semua hero.button Md36; field chrome radius 8. Terukur piksel: field/Change/Extract sama-sama 56px @2x. Tombol pending hero (spinner) diganti label berubah + disabled opacity.
- 2026-12-27: arah penyelarasan dibalik atas koreksi user: semua kontrol naik ke tier 36 (field chrome 36/content 26/font 14; bongkar_button 36, icon 18, font 14) — bukan komponen lain yang dikecilkan ke 28. Konstanta panel disesuaikan (+24 preview, +32 pack). Label tombol wajib text_trim .Cap + button_box h eksplisit (meniru hero) agar teks ter-center vertikal di 36: label naik ke atas adalah bug yang tertangkap screenshot dan diperbaiki di pass yang sama.
- 2026-12-27: audit PLAN.md atas permintaan user — 7 entri keputusan hari ini yang salah file di PLAN.md blood-ui dipindahkan verbatim ke akhir file ini (urutan kronologis aslinya sebelum entri rename bundle; keberadaannya di file sebelah adalah kesalahan workdir shell append) lalu file sebelah dihapus karena isinya hanya entri-entri tersebut; kriteria Done v1 ditandai superseded oleh V2. Status pergeseran kriteria: scope v1->V2 bergeser lewat konfirmasi user (entri V2); field custom bongkar_field, penyelarasan 36pt, rename executable bundle, dan pemasangan preflight TIDAK menggeser done criteria.
