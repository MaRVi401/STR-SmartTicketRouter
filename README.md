# e-Gov Smart Ticket Routing & Algorithm Comparator

> **Sistem Simulasi & Analisis Komparatif Algoritma Dijkstra, A\*, Q-Learning, dan Hybrid (A\* + Q-Learning) untuk Rekomendasi Distribusi Tiket Layanan e-Government Berbasis Tingkat Kerumitan.**

[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5+-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3+-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-3D_Visualization-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)

---

## 1. Latar Belakang & Studi Kasus

Repositori ini merupakan mesin simulasi dan *benchmarking* algoritma yang dikembangkan untuk memecahkan masalah **ketimpangan distribusi beban kerja tiket** pada ekosistem layanan bantuan teknis e-Government (**`egov-kominfoservice`**) di lingkungan **Dinas Komunikasi dan Informatika (Diskominfo) Kabupaten Subang**.

### Masalah yang Diselesaikan
1. **Ketimpangan Tingkat Kerumitan (*Complexity Skew*):** Sistem *ticketing* konvensional (*FIFO* atau manual) memperlakukan setiap tiket secara setara. Padahal, 1 tiket **Pembuatan Aplikasi Baru** membutuhkan usaha dan durasi jauh lebih besar dibandingkan 1 tiket **Reset Email Gov**.
2. **Homogenitas Tugas (*Task Monotony*):** Penumpukan jenis tiket berat yang sama pada satu staf operator menyebabkan *bottleneck* dan memperlambat *Service Level Agreement* (SLA).
3. **Keterbatasan Adaptasi Dinamis:** Ketika terjadi lonjakan pengajuan serentak (*burst traffic*) atau terdapat staf yang cuti/nonaktif (*failover*), sistem membutuhkan rekomendasi pengalihan tiket secara otomatis, cepat, dan adil.

---

## 2. Pemodelan Matematis & Spesifikasi Algoritma

### 2.1. Pemetaan Bobot Kerumitan Layanan (`egov-kominfoservice`)
Setiap kategori layanan memiliki skor beban dasar ($W_{\text{base}}$) dan pengali prioritas urgensi dari Kepala Dinas ($P_{\text{prioritas}} \in \{1.0, 1.5\}$):

| Kode Layanan | Kategori Layanan e-Government | Tingkat Kerumitan | Bobot Dasar ($W_{\text{base}}$) |
| :--- | :--- | :--- | :---: |
| `APP_NEW` | Pembuatan Aplikasi Baru (`appscreation`) | Tinggi (*Heavy*) | `120` poin |
| `APP_DEV` | Pengembangan Fitur Aplikasi | Menengah–Tinggi | `75` poin |
| `SUBDOMAIN` | Pengelolaan Subdomain & Hosting (`subdomain`) | Menengah (*Medium*) | `30` poin |
| `COMPLAINT` | Pengaduan Elektronik (`complaint`) | Rendah (*Light*) | `15` poin |
| `EMAIL_GOV` | Layanan Email Instansi / ASN (`email-e-gov`) | Rendah (*Light*) | `10` poin |

### 2.2. Fungsi Biaya Penugasan (*Assignment Cost Function*)
Untuk mengalokasikan tiket $t$ ke staf operator $s$, sistem menghitung total biaya penugasan:

$$\text{Cost}(s, t) = B_{\text{aktif}}(s) + \big(W_{\text{base}}(t) \times P_{\text{prioritas}}(t)\big) + \big(\lambda \cdot N_{\text{sejenis}}(s, \text{jenis}(t))\big)$$

* **$B_{\text{aktif}}(s)$**: Akumulasi poin beban kerja aktif yang sedang ditangani staf $s$.
* **$W_{\text{base}}(t) \times P_{\text{prioritas}}(t)$**: Beban tiket baru yang telah dikalikan faktor urgensi.
* **$\lambda \cdot N_{\text{sejenis}}(s, \text{jenis}(t))$**: **Pinalti Homogenitas** untuk mencegah satu staf menerima jenis tiket berat yang sama secara berulang.

### 2.3. Empat Algoritma yang Dikomparasi
1. **Dijkstra:** Mengevaluasi seluruh kombinasi staf aktif secara menyeluruh (*exhaustive*) untuk menjamin biaya minimum global pada kondisi antrean saat itu.
2. **A\* (A-Star):** Menggunakan fungsi $f(n) = g(n) + h(n)$ dengan heuristik jarak beban staf terhadap rata-rata beban ideal ($\bar{B}_{\text{ideal}}$) serta bonus spesialisasi staf.
3. **Q-Learning (Reinforcement Learning):** Agen dilatih pada simulasi pola kedatangan tiket harian untuk memaksimalkan *reward* pemerataan beban dan mencegah *bottleneck* secara proaktif.
4. **Hybrid (A\* + Q-Learning):** Menggabungkan kecepatan pencarian heuristik A\* dengan pengalaman historis Q-Learning melalui fungsi evaluasi:
   $$f_{\text{hybrid}}(n) = g(n) + h_{\text{A*}}(n) - \alpha \cdot Q(s, a)$$

---

## 3. Metrik Evaluasi Penelitian (KPI BAB IV)

Keoptimalan masing-masing algoritma diukur menggunakan empat indikator kuantitatif:
1. **Standar Deviasi Beban Kerumitan ($\sigma_{\text{workload}}$):** Mengukur pemerataan total poin kerumitan antar-staf (semakin rendah $\rightarrow$ semakin merata).
2. **Indeks Diversitas Tugas (*Shannon Entropy* $H'$):** Mengukur variasi jenis layanan yang ditangani setiap staf (semakin tinggi $\rightarrow$ tugas tidak monoton).
3. **Rata-rata Waktu Penyelesaian Layanan (*Average Turnaround Time / SLA*):** Rata-rata waktu tunggu hingga penyelesaian tiket dalam menit simulasi (semakin rendah $\rightarrow$ semakin cepat).
4. **Waktu Komputasi Algoritma (*Execution Time*):** Durasi eksekusi fungsi algoritma di CPU dalam milidetik (`performance.now()`).

---

## 4. Struktur Direktori Proyek

```text
smart-ticket-router/
├── .vscode/
│   └── settings.json           # Konfigurasi linter Tailwind CSS
├── src/
│   ├── algorithms/
│   │   ├── costModel.js        # Rumus biaya penugasan & kalkulasi 4 metrik KPI
│   │   ├── dijkstra.js         # Implementasi algoritma Dijkstra
│   │   ├── astar.js            # Implementasi algoritma A* (A-Star)
│   │   ├── qLearning.js        # Implementasi pelatihan & inferensi Q-Learning
│   │   └── hybridAStarQL.js    # Implementasi algoritma Hybrid (A* + Q-Learning)
│   ├── components/
│   │   ├── SimulationScene3D.jsx # Visualisasi 3D Three.js workdesk & beban staf
│   │   └── BenchmarkTable.jsx    # Tabel komparasi metrik & fitur Export CSV
│   ├── data/
│   │   └── servicePresets.js   # Pemetaan layanan e-Gov & generator skenario seeded
│   ├── App.jsx                 # Antarmuka utama, kontrol parameter & panel hasil
│   ├── index.css               # Direktif Tailwind CSS
│   └── main.jsx                # Entry point React
├── package.json
├── tailwind.config.js
└── README.md
```

---

## 5. Panduan Instalasi & Menjalankan Proyek

### Prasyarat
* **Node.js** versi `18.x` atau lebih baru
* **npm** atau **yarn**

### Langkah Menjalankan
1. **Clone atau masuk ke direktori proyek:**
   ```bash
   cd smart-ticket-router
   ```
2. **Instal seluruh dependensi:**
   ```bash
   npm install
   ```
3. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
4. **Buka di browser:** Akses `http://localhost:5173`.

---

## 6. Skenario Pengujian Standar

Aplikasi menyediakan empat skenario uji berbasis *deterministic seed* untuk menjamin perbandingan yang adil antar-algoritma:
1. **Beban Normal:** 20 tiket masuk bertahap dengan proporsi kerumitan seimbang.
2. **Burst Traffic:** 50 tiket masuk serentak dengan dominasi layanan kerumitan tinggi (`APP_NEW` dan `APP_DEV`).
3. **Simulasi Jam Kerja Harian:** 40 tiket dengan pola fluktuatif (pagi didominasi tiket ringan, siang tiket berat, sore tiket sedang).
4. **Uji Failover (Staf Offline):** Simulasi penonaktifan 1–2 staf operator untuk menguji kecepatan dan keadilan *re-routing* beban kerja ke staf yang tersisa.

Hasil pengujian dapat langsung diunduh dalam format **`.csv`** melalui tombol **Export CSV (BAB IV)** untuk keperluan tabulasi dan analisis statistik skripsi.

---

## 7. Informasi Akademik

* **Penulis:** Ahmad Yassin Hasan Al-bana (NIM: 2305001)
* **Program Studi:** D4 Rekayasa Perangkat Lunak — Politeknik Negeri Indramayu (POLINDRA)
* **Studi Kasus:** Bidang e-Government, Dinas Komunikasi dan Informatika Kabupaten Subang