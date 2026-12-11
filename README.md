# Smart Ticket Router & Algorithm Comparator (10-Tier Multi-Staff)

> **Sistem Simulasi & Evaluasi Komparatif Algoritma Dijkstra, A*, Q-Learning, dan Hybrid (A* + Q-Learning) untuk Optimasi Distribusi Beban Kerja Dinamis pada Sistem Ticketing 10 Tingkat Kerumitan.**

[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5+-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3+-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Lucide Icons](https://img.shields.io/badge/Lucide_Icons-UI-F56565?logo=lucide&logoColor=white)](https://lucide.dev/)

---

## 1. Latar Belakang & Pernyataan Masalah

Repositori ini merupakan pengembangan domain dari proyek HKI `algorithmComparation` (*Evaluasi Komparatif Algoritma Graph Search dan Reinforcement Learning untuk Pencarian Jalur Terpendek Berbasis Simulasi Web*) ke dalam studi kasus **Dynamic Multi-Tier Ticket Routing**.

Pada sistem layanan bantuan teknis/*ticketing* yang menangani **10 jenis tingkat kerumitan tiket (Tier 1 hingga Tier 10)** serta ditangani oleh jumlah staf yang bervariasi secara dinamis (**1 orang, 2 orang, hingga 10 staf aktif**), penugasan manual menimbulkan permasalahan struktural begitu jumlah staf yang bertugas lebih dari 1 orang (K > 1):

1. **Fenomena *Cherry-Picking* (Pemilihan Tiket Mudah):** Saat 2 hingga 10 staf bekerja bersamaan, staf tertentu cenderung mengambil tiket berkerumitan rendah (`T-01` s.d. `T-03`), sementara tiket dengan kerumitan tinggi (`T-08` s.d. `T-10`) terbengkalai atau menumpuk pada staf lain.
2. **Ketimpangan Akumulasi Beban Kerumitan (*Complexity Skew*):** Menghitung beban kerja berdasarkan jumlah kuantitas tiket bersifat bias; 2 tiket ekstrem (`T-10`) memiliki bobot kognitif dan durasi jauh lebih besar dibandingkan 5 tiket ringan (`T-01`).
3. **Fluktuasi Jumlah Staf Aktif (*Dynamic Workforce Scaling*):** Kapasitas staf yang aktif berubah secara dinamis (1 ≤ K ≤ 10) sehingga pembagian statis gagal menjaga keseimbangan beban kerja.
4. **Homogenitas Tugas (*Task Monotony*):** Penugasan jenis tiket berat yang sama secara beruntun kepada satu staf memicu kejenuhan dan memperlambat penyelesaian layanan.

---

## 2. Pemodelan Matematis & Spesifikasi Algoritma

### 2.1. Klasifikasi 10 Jenis Tiket & Bobot Kerumitan (W_base)
Setiap tiket masuk diklasifikasikan ke dalam 10 tingkat kesulitan (`T-01` s.d. `T-10`) dengan pengali urgensi **M_urgensi** bernilai `1.0` (Normal) atau `1.25` (Mendesak):

| Kode Tipe | Tingkat Kesulitan | Kategori Beban | Bobot Dasar (W_base) | Estimasi Durasi | Aturan Khusus Distribusi |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **`T-01`** | Level 1 (Sangat Mudah) | Light | `10` pt | ~15 menit | Pengisi sela kapasitas kosong staf |
| **`T-02`** | Level 2 (Mudah) | Light | `20` pt | ~30 menit | Pengisi sela kapasitas kosong staf |
| **`T-03`** | Level 3 (Cukup Mudah) | Light–Medium | `30` pt | ~45 menit | Penyeimbang antrean ringan |
| **`T-04`** | Level 4 (Menengah Bawah) | Medium | `40` pt | ~1 jam | Distribusi merata standar |
| **`T-05`** | Level 5 (Menengah) | Medium | `50` pt | ~1.5 jam | Distribusi merata standar |
| **`T-06`** | Level 6 (Menengah Atas) | Medium | `60` pt | ~2 jam | Penyeimbang beban antar staf |
| **`T-07`** | Level 7 (Cukup Sulit) | Medium–Heavy | `75` pt | ~3 jam | Dibatasi maks. 2 tiket aktif per staf |
| **`T-08`** | Level 8 (Sulit) | Heavy | `90` pt | ~4 jam | Diprioritaskan ke staf beban terendah |
| **`T-09`** | Level 9 (Sangat Sulit) | Heavy | `110` pt | ~6 jam | Penalti ekstrem jika staf sudah memegang `T-09`/`T-10` |
| **`T-10`** | Level 10 (Kompleks / Kritis) | Extreme | `130` pt | ~8+ jam | Eksklusif 1 tiket aktif; wajib ke staf paling luang |

### 2.2. Fungsi Biaya Penugasan (*Assignment Cost Function*)
Untuk mengalokasikan tiket baru **t** ke staf aktif **j**, sistem menghitung total biaya penugasan:

```text
Cost(j, t) = L_j + W_eff(t) + P_monoton(j, T_i) + P_overload(j) + P_extreme(j, t)
```

* **L_j**: Total akumulasi poin beban kerja aktif yang sedang ditangani staf **j**.
* **W_eff(t) = W_base(t) × M_urgensi(t)**: Bobot efektif tiket masuk.
* **P_monoton(j, T_i) = α × n_same**: **Penalti Homogenitas** (default α = 35 poin) untuk mencegah penumpukan tipe tiket yang sama pada satu staf.
* **P_overload(j) & P_extreme(j, t)**: Penalti kapasitas maksimal (C_max = 250 poin) dan pembatasan tumpukan tiket level ekstrem (`T-09` & `T-10`).

### 2.3. Empat Algoritma yang Dikomparasi
1. **Dijkstra:** Mengevaluasi seluruh kandidat node staf aktif berdasarkan akumulasi biaya minimum `g(n)` tanpa heuristik pengarah (*blind cost-based search*).
2. **A* (A-Star):** Menggunakan fungsi evaluasi `f(n) = g(n) + h(n)`, di mana heuristik `h(n) = 1.35 × max(0, L_proj - L_ideal)` memangkas cabang penugasan yang melebihi rata-rata beban ideal tim.
3. **Q-Learning (ML):** Agen *Reinforcement Learning* dilatih pada simulasi variasi jumlah staf (1 ≤ K ≤ 10) dan kedatangan tiket acak (`T-01` s.d. `T-10`) menggunakan *Bellman Update* dengan *reward* berbasis *Jain's Fairness Index*.
4. **Hybrid (A* + Q-Learning):** Menggabungkan presisi heuristik A* dengan memori kebijakan adaptif Q-Learning melalui fungsi evaluasi:
   ```text
   f_hybrid(n) = g(n) + (w1 × h(n)) - (w2 × Q(s, a))
   ```

---

## 3. Metrik Evaluasi Penelitian (KPI BAB IV)

Keoptimalan keempat algoritma diukur secara kuantitatif menggunakan empat metrik utama:
1. **Standar Deviasi Beban Kerumitan (σ_L):** Mengukur penyebaran total poin kerumitan antar seluruh staf aktif (semakin mendekati `0` → distribusi paling merata).
2. **Jain's Fairness Index (J):** Mengukur tingkat keadilan alokasi beban kerja tim pada rentang `0` hingga `1` (semakin mendekati `1.0` → tidak ada ketimpangan beban antar staf).
3. **Indeks Diversitas Tipe Tiket (*Shannon Entropy* H'):** Mengukur keragaman tingkat kesulitan tiket (`T-01` s.d. `T-10`) yang diterima setiap staf (semakin tinggi → tugas bervariasi dan tidak monoton).
4. **Waktu Komputasi Keputusan (*Execution Time*):** Durasi eksekusi fungsi algoritma di CPU dalam milidetik (`performance.now()`).

---

## 4. Struktur Direktori Proyek

```text
STR-SmartTicketRouter/
├── src/
│   ├── algorithms/
│   │   ├── costModel.js          # Definisi bobot Tipe 1-10, penalti monoton, & Jain's Fairness
│   │   ├── dijkstra.js           # Adaptasi Dijkstra untuk state-space assignment
│   │   ├── astar.js              # Adaptasi A* dengan heuristik selisih beban rata-rata
│   │   ├── qLearning.js          # Agen & Q-Table training untuk variasi jumlah staf 1-10
│   │   └── hybridAStarQL.js      # Penggabungan heuristik A* dan kebijakan Q-Learning
│   ├── data/
│   │   ├── ticketTiers.js        # Konfigurasi 10 jenis tingkat kerumitan tiket (T-01 s.d. T-10)
│   │   └── benchmarkScenarios.js # 4 skenario uji (K=2, K=10, Dynamic K, Heavy-Skewed)
│   ├── components/
│   │   ├── Header.jsx            # Navigasi, tombol modal, & ringkasan 4 metrik KPI real-time
│   │   ├── Sidebar.jsx           # Kontrol jumlah staf (1-10), generator tiket, & run algoritma
│   │   ├── WorkloadBoard.jsx     # Visualisasi matriks tumpukan tiket Tipe 1-10 per staf
│   │   ├── TrainingModal.jsx     # Modal pelatihan & grafik konvergensi reward Q-Learning
│   │   └── BenchmarkModal.jsx    # Tabel komparasi 4 algoritma & tombol Export CSV
│   ├── hooks/
│   │   └── useTicketRouting.js   # Orkestrasi state routing dinamis & batch benchmarking
│   ├── App.jsx                   # Komponen utama aplikasi
│   ├── index.css                 # Konfigurasi Tailwind CSS
│   └── main.jsx                  # Entry point React
├── package.json
├── tailwind.config.js
└── README.md
```

---

## 5. Panduan Instalasi & Menjalankan Proyek

### Prasyarat
* **Node.js** versi `18.x` atau lebih baru
* **npm**

### Langkah Menjalankan
1. **Masuk ke direktori proyek:**
   ```bash
   cd STR-SmartTicketRouter
   ```
2. **Instal seluruh dependensi (termasuk `lucide-react`):**
   ```bash
   npm install
   ```
3. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
4. **Buka di browser:** Akses `http://localhost:5173`.

---

## 6. Skenario Pengujian Otomatis (*Auto-Benchmarking*)

Fitur **Benchmark 4 Algoritma** menjalankan keempat metode secara otomatis menggunakan *deterministic seed* (`2305001`) pada empat skenario uji standar:
1. **Skenario Duet (K = 2 Staf):** 20 tiket campuran `T-01` s.d. `T-10` untuk menguji pencegahan *cherry-picking* pada 2 staf aktif.
2. **Tim Penuh *Burst Traffic* (K = 10 Staf):** 60 tiket acak masuk beruntun pada 10 staf aktif untuk menguji skalabilitas waktu komputasi.
3. **Fluktuasi Staf Dinamis (K: 2 → 6 → 3):** Simulasi penambahan 4 staf baru di tengah antrean dan penonaktifan 3 staf (*shift* selesai) untuk menguji adaptasi *re-balancing*.
4. **Dominasi Tiket Rumit (*Heavy-Skewed*):** 30 tiket dengan 70% probabilitas tingkat kerumitan tinggi–ekstrem (`T-07` s.d. `T-10`) pada 5 staf aktif.

Seluruh hasil komparasi dapat diunduh langsung ke format **`.csv`** melalui tombol **Export CSV (BAB IV)** untuk keperluan analisis statistik pada laporan tugas akhir.

---

## 7. Informasi Akademik

* **Penulis:** Ahmad Yassin Hasan Al-bana (NIM: 2305001)
* **Program Studi:** D4 Rekayasa Perangkat Lunak — Politeknik Negeri Indramayu (POLINDRA)
* **Basis Rujukan:** Pengembangan Domain dari Proyek HKI `algorithmComparation`

`Get-ChildItem -Path package.json, index.html, src -Recurse -File | ForEach-Object { "`n===== FILE: $($_.FullName) =====`n" + (Get-Content $_.FullName -Raw) } | Out-File -FilePath code-dump.txt -Encoding utf8`