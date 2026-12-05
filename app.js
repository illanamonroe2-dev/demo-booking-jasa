const NOMOR_WA_STUDIO = "6281234567890";

const LAYANAN = [
  {
    id: "potong-klasik",
    nama: "Potong Rambut Presisi",
    kategori: "Potong",
    durasi: 45,
    harga: 75000,
    deskripsi: "Konsultasi gaya, gunting & clipper rapi, bilas air hangat, pijat bahu singkat, dan penataan."
  },
  {
    id: "potong-panjang",
    nama: "Potong Rambut Panjang / Scissor Cut",
    kategori: "Potong",
    durasi: 60,
    harga: 95000,
    deskripsi: "Pengerjaan penuh dengan gunting untuk menjaga tekstur alami rambut medium hingga panjang."
  },
  {
    id: "rapikan-jenggot",
    nama: "Rapikan Jenggot & Kumis",
    kategori: "Perawatan",
    durasi: 25,
    harga: 45000,
    deskripsi: "Pembentukan garis rahang dengan handuk hangat, pisau cukur baru, dan minyak penenang kulit."
  },
  {
    id: "perawatan-kulit-kepala",
    nama: "Detoks Kulit Kepala",
    kategori: "Perawatan",
    durasi: 30,
    harga: 65000,
    deskripsi: "Pembersihan residu produk styling dan ketombe ringan dengan pijat relaksasi 15 menit."
  },
  {
    id: "pewarnaan-natural",
    nama: "Pewarnaan Natural / Tutup Uban",
    kategori: "Perawatan",
    durasi: 45,
    harga: 120000,
    deskripsi: "Cat rambut non-amonia bernuansa hitam kecokelatan alami yang tidak tampak kaku."
  },
  {
    id: "paket-lengkap",
    nama: "Sesi Lengkap Kala",
    kategori: "Paket",
    durasi: 75,
    harga: 135000,
    deskripsi: "Potong rambut presisi, rapikan jenggot dengan handuk hangat, dan detoks kulit kepala."
  },
  {
    id: "paket-ayah-anak",
    nama: "Sesi Bersama (2 Orang)",
    kategori: "Paket",
    durasi: 90,
    harga: 135000,
    deskripsi: "Dua sesi potong rambut presisi berurutan atau bersamaan di dua kursi."
  }
];

const KAPSTER = [
  {
    id: "bebas",
    inisial: "KL",
    nama: "Kapster Tersedia",
    keahlian: "Disesuaikan otomatis dengan jadwal tercepat yang kosong.",
    pengalaman: "Fleksibel"
  },
  {
    id: "raka",
    inisial: "RK",
    nama: "Raka Mahendra",
    keahlian: "Spesialis potongan klasik, side part, dan scissor cut rambut medium.",
    pengalaman: "7 tahun"
  },
  {
    id: "ilham",
    inisial: "IL",
    nama: "Ilham Nugroho",
    keahlian: "Spesialis taper fade rapi, crop bertekstur, dan perawatan jenggot.",
    pengalaman: "5 tahun"
  },
  {
    id: "deni",
    inisial: "DN",
    nama: "Deni Kusuma",
    keahlian: "Spesialis potongan modern kasual dan penataan rambut lurus tebal.",
    pengalaman: "6 tahun"
  }
];

const SLOT_WAKTU = [
  "10.00", "11.00", "12.30", "14.00",
  "15.30", "17.00", "18.30", "20.00"
];

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

let kategoriAktif = "Semua";
const layananTerpilih = new Set(["potong-klasik"]);
let kapsterAktif = "bebas";
let slotAktif = "14.00";

const el = {
  tabKategori: document.getElementById("tab-kategori"),
  daftarLayanan: document.getElementById("daftar-layanan"),
  daftarKapster: document.getElementById("daftar-kapster"),
  daftarRingkasan: document.getElementById("daftar-ringkasan"),
  tombolResetPilihan: document.getElementById("tombol-reset-pilihan"),
  totalDurasi: document.getElementById("total-durasi"),
  totalHarga: document.getElementById("total-harga"),
  formReservasi: document.getElementById("form-reservasi"),
  inputNama: document.getElementById("input-nama"),
  inputTanggal: document.getElementById("input-tanggal"),
  gridSlot: document.getElementById("grid-slot"),
  infoSlotTerpilih: document.getElementById("info-slot-terpilih"),
  selectKapster: document.getElementById("select-kapster"),
  inputCatatan: document.getElementById("input-catatan"),
  teksPratinjauWa: document.getElementById("teks-pratinjau-wa"),
  tombolSalinWa: document.getElementById("tombol-salin-wa"),
  pesanValidasi: document.getElementById("pesan-validasi"),
  bilahBawah: document.getElementById("bilah-bawah"),
  bilahJumlah: document.getElementById("bilah-jumlah"),
  bilahDetail: document.getElementById("bilah-detail")
};

function formatRupiah(angka) {
  return `Rp${angka.toLocaleString("id-ID")}`;
}

function tanggalLokalIso(tgl) {
  const tahun = tgl.getFullYear();
  const bulan = String(tgl.getMonth() + 1).padStart(2, "0");
  const hari = String(tgl.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function formatTanggalIndonesia(nilaiIso) {
  if (!nilaiIso) {
    return "Belum dipilih";
  }
  const bagian = nilaiIso.split("-").map(Number);
  if (bagian.length !== 3) {
    return nilaiIso;
  }
  const tgl = new Date(bagian[0], bagian[1] - 1, bagian[2]);
  return `${NAMA_HARI[tgl.getDay()]}, ${tgl.getDate()} ${NAMA_BULAN[tgl.getMonth()]} ${tgl.getFullYear()}`;
}

function ambilDaftarTerpilih() {
  return LAYANAN.filter((item) => layananTerpilih.has(item.id));
}

function hitungTotal() {
  const terpilih = ambilDaftarTerpilih();
  const totalHarga = terpilih.reduce((acc, item) => acc + item.harga, 0);
  const totalDurasi = terpilih.reduce((acc, item) => acc + item.durasi, 0);
  return { terpilih, totalHarga, totalDurasi };
}

function susunPesanWhatsapp() {
  const { terpilih, totalHarga, totalDurasi } = hitungTotal();
  const nama = el.inputNama.value.trim() || "[Nama Anda]";
  const tanggal = formatTanggalIndonesia(el.inputTanggal.value);
  const jam = slotAktif ? `${slotAktif} WIB` : "[Pilih jam]";
  const kapster = KAPSTER.find((k) => k.id === kapsterAktif) || KAPSTER[0];
  const catatan = el.inputCatatan.value.trim();

  const barisLayanan = terpilih.length > 0
    ? terpilih.map((item) => `- ${item.nama} (${formatRupiah(item.harga)})`).join("\n")
    : "- [Belum ada layanan dipilih]";

  const baris = [
    "Halo Kala Ruang Cukur, saya ingin membuat jadwal:",
    "",
    `Nama: ${nama}`,
    `Tanggal: ${tanggal}`,
    `Waktu: ${jam}`,
    `Kapster: ${kapster.nama}`,
    "",
    "Layanan:",
    barisLayanan,
    "",
    `Estimasi durasi: ${totalDurasi} menit`,
    `Total estimasi: ${formatRupiah(totalHarga)}`
  ];

  if (catatan) {
    baris.push(`Catatan: ${catatan}`);
  }

  baris.push("", "Mohon konfirmasi ketersediaan slotnya. Terima kasih.");
  return baris.join("\n");
}

function renderLayanan() {
  const daftar = kategoriAktif === "Semua"
    ? LAYANAN
    : LAYANAN.filter((item) => item.kategori === kategoriAktif);

  el.daftarLayanan.innerHTML = "";

  daftar.forEach((item) => {
    const dipilih = layananTerpilih.has(item.id);
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = dipilih ? "baris-layanan terpilih" : "baris-layanan";
    tombol.setAttribute("aria-pressed", String(dipilih));

    tombol.innerHTML = `
      <div class="layanan-info">
        <div class="layanan-kepala">
          <span class="layanan-nama">${item.nama}</span>
          <span class="layanan-durasi mono">${item.durasi} mnt</span>
        </div>
        <p class="layanan-desk">${item.deskripsi}</p>
      </div>
      <div class="layanan-kanan">
        <span class="layanan-harga mono">${formatRupiah(item.harga)}</span>
        <span class="tanda-pilih">${dipilih ? "Dipilih" : "Pilih"}</span>
      </div>
    `;

    tombol.addEventListener("click", () => {
      if (layananTerpilih.has(item.id)) {
        layananTerpilih.delete(item.id);
      } else {
        layananTerpilih.add(item.id);
      }
      el.pesanValidasi.textContent = "";
      renderLayanan();
      perbaruiRingkasan();
    });

    el.daftarLayanan.appendChild(tombol);
  });
}

function renderKapster() {
  el.daftarKapster.innerHTML = "";
  el.selectKapster.innerHTML = "";

  KAPSTER.forEach((item) => {
    const dipilih = item.id === kapsterAktif;
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = dipilih ? "baris-kapster terpilih" : "baris-kapster";
    tombol.setAttribute("aria-pressed", String(dipilih));

    tombol.innerHTML = `
      <span class="inisial-kapster" aria-hidden="true">${item.inisial}</span>
      <div class="kapster-meta">
        <span class="kapster-nama">${item.nama}</span>
        <span class="kapster-keahlian">${item.keahlian}</span>
      </div>
      <span class="kapster-pengalaman mono">${item.pengalaman}</span>
    `;

    tombol.addEventListener("click", () => {
      kapsterAktif = item.id;
      el.selectKapster.value = item.id;
      renderKapster();
      perbaruiPratinjau();
    });

    el.daftarKapster.appendChild(tombol);

    const opsi = document.createElement("option");
    opsi.value = item.id;
    opsi.textContent = item.nama;
    opsi.selected = dipilih;
    el.selectKapster.appendChild(opsi);
  });
}

function renderSlot() {
  el.gridSlot.innerHTML = "";
  el.infoSlotTerpilih.textContent = slotAktif ? `${slotAktif} WIB` : "Belum dipilih";

  SLOT_WAKTU.forEach((jam) => {
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = jam === slotAktif ? "tombol-slot aktif" : "tombol-slot";
    tombol.textContent = jam;
    tombol.setAttribute("aria-pressed", String(jam === slotAktif));

    tombol.addEventListener("click", () => {
      slotAktif = jam;
      el.pesanValidasi.textContent = "";
      renderSlot();
      perbaruiPratinjau();
    });

    el.gridSlot.appendChild(tombol);
  });
}

function perbaruiPratinjau() {
  el.teksPratinjauWa.textContent = susunPesanWhatsapp();
}

function perbaruiRingkasan() {
  const { terpilih, totalHarga, totalDurasi } = hitungTotal();

  el.daftarRingkasan.innerHTML = "";
  el.tombolResetPilihan.classList.toggle("tersembunyi", terpilih.length === 0);

  if (terpilih.length === 0) {
    const kosong = document.createElement("p");
    kosong.className = "teks-kosong";
    kosong.textContent = "Belum ada layanan dipilih. Pilih minimal satu layanan pada daftar di atas.";
    el.daftarRingkasan.appendChild(kosong);
  } else {
    terpilih.forEach((item) => {
      const baris = document.createElement("div");
      baris.className = "item-ringkasan";
      baris.innerHTML = `
        <span>${item.nama}</span>
        <span class="mono">${formatRupiah(item.harga)}</span>
      `;
      el.daftarRingkasan.appendChild(baris);
    });
  }

  el.totalDurasi.textContent = `${totalDurasi} menit`;
  el.totalHarga.textContent = formatRupiah(totalHarga);

  el.bilahBawah.classList.toggle("tersembunyi", terpilih.length === 0);
  el.bilahJumlah.textContent = `${terpilih.length} layanan dipilih`;
  el.bilahDetail.textContent = `${totalDurasi} menit \u00B7 ${formatRupiah(totalHarga)}`;

  perbaruiPratinjau();
}

function mulai() {
  const hariIni = tanggalLokalIso(new Date());
  el.inputTanggal.min = hariIni;
  el.inputTanggal.value = hariIni;

  el.tabKategori.addEventListener("click", (event) => {
    const target = event.target.closest(".tab-item");
    if (!target) {
      return;
    }
    kategoriAktif = target.dataset.kategori;
    el.tabKategori.querySelectorAll(".tab-item").forEach((tab) => {
      tab.classList.toggle("aktif", tab === target);
    });
    renderLayanan();
  });

  el.tombolResetPilihan.addEventListener("click", () => {
    layananTerpilih.clear();
    renderLayanan();
    perbaruiRingkasan();
  });

  el.selectKapster.addEventListener("change", (event) => {
    kapsterAktif = event.target.value;
    renderKapster();
    perbaruiPratinjau();
  });

  el.inputNama.addEventListener("input", () => {
    el.pesanValidasi.textContent = "";
    perbaruiPratinjau();
  });

  el.inputTanggal.addEventListener("change", perbaruiPratinjau);
  el.inputCatatan.addEventListener("input", perbaruiPratinjau);

  el.tombolSalinWa.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(susunPesanWhatsapp());
      el.tombolSalinWa.textContent = "Tersalin";
      setTimeout(() => {
        el.tombolSalinWa.textContent = "Salin Teks";
      }, 1500);
    } catch (galat) {
      el.tombolSalinWa.textContent = "Gagal salin";
    }
  });

  el.formReservasi.addEventListener("submit", (event) => {
    event.preventDefault();
    const { terpilih } = hitungTotal();

    if (terpilih.length === 0) {
      el.pesanValidasi.textContent = "Pilih minimal satu layanan terlebih dahulu.";
      return;
    }

    if (!el.inputNama.value.trim()) {
      el.pesanValidasi.textContent = "Isi nama pemesan sebelum mengirim ke WhatsApp.";
      el.inputNama.focus();
      return;
    }

    if (!el.inputTanggal.value || !slotAktif) {
      el.pesanValidasi.textContent = "Tentukan tanggal dan slot waktu kedatangan.";
      return;
    }

    el.pesanValidasi.textContent = "";
    const teks = encodeURIComponent(susunPesanWhatsapp());
    window.open(`https://wa.me/${NOMOR_WA_STUDIO}?text=${teks}`, "_blank", "noopener");
  });

  renderLayanan();
  renderKapster();
  renderSlot();
  perbaruiRingkasan();
}

mulai();
