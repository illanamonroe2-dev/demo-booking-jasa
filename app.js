const NOMOR_WA_STUDIO = "6281234567890";

// Konfigurasi operasional terpusat (0 = Minggu, 1 = Senin, ..., 6 = Sabtu).
// Ubah nilai hari menjadi null untuk menjadikannya hari tutup — seluruh tampilan & slot ikut berubah otomatis.
const JADWAL_MINGGUAN = {
  0: { buka: "09:00", tutup: "21:00" }, // Minggu
  1: null,                              // Senin (Tutup)
  2: { buka: "10:00", tutup: "21:00" }, // Selasa
  3: { buka: "10:00", tutup: "21:00" }, // Rabu
  4: { buka: "10:00", tutup: "21:00" }, // Kamis
  5: { buka: "10:00", tutup: "21:00" }, // Jumat
  6: { buka: "09:00", tutup: "21:00" }  // Sabtu
};

const INTERVAL_SLOT_MENIT = 60;     // Jarak antar slot reservasi (60 menit)
const JEDA_MINIMAL_MENIT = 30;      // Pemesanan hari ini minimal 30 menit sebelum jam sesi
const DURASI_MINIMUM_SESI = 30;     // Acuan batas tutup jika layanan belum dipilih
const BATAS_HARI_RESERVASI = 30;    // Reservasi dibuka sampai 30 hari ke depan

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

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

let kategoriAktif = "Semua";
const layananTerpilih = new Set(["potong-klasik"]);
let kapsterAktif = "bebas";
let slotAktifMenit = null;
let hasilSlotTerakhir = null;

const el = {
  statusStudio: document.getElementById("status-studio"),
  titikStatusStudio: document.getElementById("titik-status-studio"),
  teksStatusStudio: document.getElementById("teks-status-studio"),
  heroJamHariIni: document.getElementById("hero-jam-hari-ini"),
  heroBatasPesan: document.getElementById("hero-batas-pesan"),
  tabKategori: document.getElementById("tab-kategori"),
  daftarLayanan: document.getElementById("daftar-layanan"),
  daftarKapster: document.getElementById("daftar-kapster"),
  daftarRingkasan: document.getElementById("daftar-ringkasan"),
  tombolResetPilihan: document.getElementById("tombol-reset-pilihan"),
  ringkasanJamSesi: document.getElementById("ringkasan-jam-sesi"),
  totalDurasi: document.getElementById("total-durasi"),
  totalHarga: document.getElementById("total-harga"),
  formReservasi: document.getElementById("form-reservasi"),
  inputNama: document.getElementById("input-nama"),
  inputTanggal: document.getElementById("input-tanggal"),
  infoJamTanggal: document.getElementById("info-jam-tanggal"),
  infoSlotTerpilih: document.getElementById("info-slot-terpilih"),
  infoSlotPeringatan: document.getElementById("info-slot-peringatan"),
  gridSlot: document.getElementById("grid-slot"),
  catatanSlot: document.getElementById("catatan-slot"),
  selectKapster: document.getElementById("select-kapster"),
  inputCatatan: document.getElementById("input-catatan"),
  teksPratinjauWa: document.getElementById("teks-pratinjau-wa"),
  tombolSalinWa: document.getElementById("tombol-salin-wa"),
  pesanValidasi: document.getElementById("pesan-validasi"),
  tombolKirimWa: document.getElementById("tombol-kirim-wa"),
  daftarJadwalBuka: document.getElementById("daftar-jadwal-buka"),
  bilahBawah: document.getElementById("bilah-bawah"),
  bilahJumlah: document.getElementById("bilah-jumlah"),
  bilahDetail: document.getElementById("bilah-detail")
};

function formatRupiah(angka) {
  return `Rp${angka.toLocaleString("id-ID")}`;
}

function waktuKeMenit(teksJam) {
  const [jam, menit] = teksJam.split(":").map(Number);
  return jam * 60 + menit;
}

function menitKeJamTitik(totalMenit) {
  const jam = Math.floor(totalMenit / 60);
  const menit = totalMenit % 60;
  return `${String(jam).padStart(2, "0")}.${String(menit).padStart(2, "0")}`;
}

function formatRentangJam(jadwal) {
  if (!jadwal) {
    return "Tutup";
  }
  return `${jadwal.buka.replace(":", ".")} – ${jadwal.tutup.replace(":", ".")}`;
}

function tanggalLokalIso(tgl) {
  const tahun = tgl.getFullYear();
  const bulan = String(tgl.getMonth() + 1).padStart(2, "0");
  const hari = String(tgl.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function parseIsoLokal(nilaiIso) {
  if (!nilaiIso) {
    return null;
  }
  const bagian = nilaiIso.split("-").map(Number);
  if (bagian.length !== 3 || bagian.some(Number.isNaN)) {
    return null;
  }
  return new Date(bagian[0], bagian[1] - 1, bagian[2]);
}

function tambahHari(tgl, jumlahHari) {
  const hasil = new Date(tgl.getFullYear(), tgl.getMonth(), tgl.getDate());
  hasil.setDate(hasil.getDate() + jumlahHari);
  return hasil;
}

function formatTanggalIndonesia(nilaiIso) {
  const tgl = parseIsoLokal(nilaiIso);
  if (!tgl) {
    return "Belum dipilih";
  }
  return `${NAMA_HARI[tgl.getDay()]}, ${tgl.getDate()} ${NAMA_BULAN[tgl.getMonth()]} ${tgl.getFullYear()}`;
}

function formatTanggalSingkat(nilaiIso) {
  const tgl = parseIsoLokal(nilaiIso);
  if (!tgl) {
    return "-";
  }
  return `${NAMA_HARI[tgl.getDay()]}, ${tgl.getDate()} ${NAMA_BULAN[tgl.getMonth()].slice(0, 3)}`;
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

function evaluasiSlotUntukTanggal(tanggalIso, durasiMenit) {
  const sekarang = new Date();
  const hariIniIso = tanggalLokalIso(sekarang);
  const batasMaksIso = tanggalLokalIso(tambahHari(sekarang, BATAS_HARI_RESERVASI));
  const tgl = parseIsoLokal(tanggalIso);

  if (!tgl) {
    return { status: "tidak-valid", pesan: "Pilih tanggal kedatangan terlebih dahulu.", slots: [], adaTersedia: false };
  }

  if (tanggalIso < hariIniIso) {
    return { status: "lampau", pesan: "Tanggal yang dipilih sudah lewat.", slots: [], adaTersedia: false };
  }

  if (tanggalIso > batasMaksIso) {
    return {
      status: "terlalu-jauh",
      pesan: `Reservasi dibuka maksimal ${BATAS_HARI_RESERVASI} hari ke depan.`,
      slots: [],
      adaTersedia: false
    };
  }

  const namaHari = NAMA_HARI[tgl.getDay()];
  const jadwal = JADWAL_MINGGUAN[tgl.getDay()];

  if (!jadwal) {
    return {
      status: "tutup",
      pesan: `Studio tutup setiap hari ${namaHari}.`,
      jadwal: null,
      slots: [],
      adaTersedia: false
    };
  }

  const menitBuka = waktuKeMenit(jadwal.buka);
  const menitTutup = waktuKeMenit(jadwal.tutup);
  const durasiEfektif = durasiMenit > 0 ? durasiMenit : DURASI_MINIMUM_SESI;
  const menitSekarang = sekarang.getHours() * 60 + sekarang.getMinutes();
  const adalahHariIni = tanggalIso === hariIniIso;

  const slots = [];
  let jumlahTerlewati = 0;
  let jumlahMelebihiTutup = 0;

  for (let mulai = menitBuka; mulai < menitTutup; mulai += INTERVAL_SLOT_MENIT) {
    const selesai = mulai + durasiEfektif;
    let disabled = false;
    let alasan = "";

    if (adalahHariIni && mulai < menitSekarang + JEDA_MINIMAL_MENIT) {
      disabled = true;
      alasan = "Lewat";
      jumlahTerlewati += 1;
    } else if (selesai > menitTutup) {
      disabled = true;
      alasan = "Lewat tutup";
      jumlahMelebihiTutup += 1;
    }

    slots.push({
      mulai,
      selesai,
      label: menitKeJamTitik(mulai),
      disabled,
      alasan
    });
  }

  const adaTersedia = slots.some((s) => !s.disabled);
  let status = "buka";
  let pesan = "";

  if (!adaTersedia) {
    if (adalahHariIni && jumlahTerlewati > 0) {
      status = "habis-hari-ini";
      pesan = "Slot reservasi untuk hari ini sudah selesai atau tidak mencukupi sebelum jam tutup.";
    } else {
      status = "durasi-berlebih";
      pesan = `Total durasi (${durasiEfektif} menit) tidak dapat ditampung dalam jam operasional hari ${namaHari}.`;
    }
  }

  return {
    status,
    pesan,
    jadwal,
    slots,
    adaTersedia,
    jumlahMelebihiTutup,
    menitTutup
  };
}

function cariTanggalTersediaTerdekat(mulaiDariTanggal, durasiMenit, lewatkanHariPertama = false) {
  const awal = lewatkanHariPertama ? 1 : 0;
  for (let offset = awal; offset <= BATAS_HARI_RESERVASI; offset++) {
    const kandidatIso = tanggalLokalIso(tambahHari(mulaiDariTanggal, offset));
    const hasil = evaluasiSlotUntukTanggal(kandidatIso, durasiMenit);
    if (hasil.adaTersedia) {
      const slotPertama = hasil.slots.find((s) => !s.disabled);
      return {
        tanggalIso: kandidatIso,
        slotPertamaMenit: slotPertama ? slotPertama.mulai : null,
        jadwal: hasil.jadwal
      };
    }
  }
  return null;
}

function cariHariBukaBerikutnya(dariTanggal) {
  for (let offset = 1; offset <= 7; offset++) {
    const tgl = tambahHari(dariTanggal, offset);
    const jadwal = JADWAL_MINGGUAN[tgl.getDay()];
    if (jadwal) {
      return {
        hari: NAMA_HARI[tgl.getDay()],
        buka: jadwal.buka.replace(":", ".")
      };
    }
  }
  return null;
}

function perbaruiStatusStudioLive() {
  const sekarang = new Date();
  const hariIni = NAMA_HARI[sekarang.getDay()];
  const jadwalHariIni = JADWAL_MINGGUAN[sekarang.getDay()];
  const menitSekarang = sekarang.getHours() * 60 + sekarang.getMinutes();
  const bukaBerikutnya = cariHariBukaBerikutnya(sekarang);

  el.heroBatasPesan.textContent = `Min. ${JEDA_MINIMAL_MENIT} mnt sebelum sesi`;
  el.statusStudio.className = "status-buka";
  el.titikStatusStudio.className = "titik-status";

  if (!jadwalHariIni) {
    el.statusStudio.classList.add("status-tutup");
    el.titikStatusStudio.classList.add("titik-tutup");
    el.teksStatusStudio.textContent = `Tutup (${hariIni})`;
    el.heroJamHariIni.textContent = bukaBerikutnya
      ? `Buka ${bukaBerikutnya.hari}, ${bukaBerikutnya.buka} WIB`
      : "Tutup";
    return;
  }

  const menitBuka = waktuKeMenit(jadwalHariIni.buka);
  const menitTutup = waktuKeMenit(jadwalHariIni.tutup);
  el.heroJamHariIni.textContent = `${formatRentangJam(jadwalHariIni)} WIB`;

  if (menitSekarang < menitBuka) {
    el.statusStudio.classList.add("status-tunggu");
    el.titikStatusStudio.classList.add("titik-tunggu");
    el.teksStatusStudio.textContent = `Buka Pukul ${jadwalHariIni.buka.replace(":", ".")} WIB`;
  } else if (menitSekarang >= menitTutup) {
    el.statusStudio.classList.add("status-tutup");
    el.titikStatusStudio.classList.add("titik-tutup");
    el.teksStatusStudio.textContent = bukaBerikutnya
      ? `Sudah Tutup · Buka ${bukaBerikutnya.hari}`
      : "Sudah Tutup";
  } else {
    const hasilHariIni = evaluasiSlotUntukTanggal(tanggalLokalIso(sekarang), DURASI_MINIMUM_SESI);
    if (!hasilHariIni.adaTersedia) {
      el.statusStudio.classList.add("status-tunggu");
      el.titikStatusStudio.classList.add("titik-tunggu");
      el.teksStatusStudio.textContent = "Buka · Slot Hari Ini Selesai";
    } else {
      el.titikStatusStudio.classList.add("titik-hidup");
      el.teksStatusStudio.textContent = "Buka Sekarang";
    }
  }
}

function renderJadwalOperasional() {
  const urutanHari = [1, 2, 3, 4, 5, 6, 0];
  const kelompok = [];

  urutanHari.forEach((kodeHari) => {
    const jadwal = JADWAL_MINGGUAN[kodeHari];
    const kunci = jadwal ? `${jadwal.buka}-${jadwal.tutup}` : "TUTUP";
    const terakhir = kelompok[kelompok.length - 1];

    if (terakhir && terakhir.kunci === kunci) {
      terakhir.hariList.push(kodeHari);
    } else {
      kelompok.push({
        kunci,
        jadwal,
        hariList: [kodeHari]
      });
    }
  });

  // Taruh hari buka lebih dulu, lalu hari tutup di baris bawah agar enak dibaca.
  kelompok.sort((a, b) => Number(a.jadwal === null) - Number(b.jadwal === null));

  el.daftarJadwalBuka.innerHTML = "";
  kelompok.forEach((grup) => {
    const baris = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");

    if (grup.hariList.length === 1) {
      dt.textContent = NAMA_HARI[grup.hariList[0]];
    } else {
      const awal = NAMA_HARI[grup.hariList[0]];
      const akhir = NAMA_HARI[grup.hariList[grup.hariList.length - 1]];
      dt.textContent = `${awal} – ${akhir}`;
    }

    dd.className = grup.jadwal ? "mono" : "mono jadwal-tutup";
    dd.textContent = formatRentangJam(grup.jadwal);

    baris.appendChild(dt);
    baris.appendChild(dd);
    el.daftarJadwalBuka.appendChild(baris);
  });
}

function formatRentangSlotAktif(totalDurasi) {
  if (slotAktifMenit === null) {
    return null;
  }
  const mulaiTeks = menitKeJamTitik(slotAktifMenit);
  if (totalDurasi > 0) {
    const selesaiTeks = menitKeJamTitik(slotAktifMenit + totalDurasi);
    return `${mulaiTeks} – ${selesaiTeks} WIB`;
  }
  return `${mulaiTeks} WIB`;
}

function susunPesanWhatsapp() {
  const { terpilih, totalHarga, totalDurasi } = hitungTotal();
  const nama = el.inputNama.value.trim() || "[Nama Anda]";
  const tanggal = formatTanggalIndonesia(el.inputTanggal.value);
  const rentangWaktu = formatRentangSlotAktif(totalDurasi) || "[Pilih jadwal tersedia]";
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
    `Waktu: ${rentangWaktu}`,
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
      perbaruiSemuaJadwalDanRingkasan();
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
  const { totalDurasi } = hitungTotal();
  const tanggalIso = el.inputTanggal.value;
  const hasil = evaluasiSlotUntukTanggal(tanggalIso, totalDurasi);
  hasilSlotTerakhir = hasil;

  el.infoJamTanggal.textContent = hasil.jadwal
    ? `Buka ${formatRentangJam(hasil.jadwal)}`
    : (hasil.status === "tutup" ? "Libur" : "");

  // Validasi slot yang sedang dipilih agar tidak pernah menunjuk jam yang sudah lewat / melebihi tutup.
  const slotMasihValid = hasil.slots.some(
    (s) => !s.disabled && s.mulai === slotAktifMenit
  );
  if (!slotMasihValid) {
    const slotPertama = hasil.slots.find((s) => !s.disabled);
    slotAktifMenit = slotPertama ? slotPertama.mulai : null;
  }

  const rentangAktif = formatRentangSlotAktif(totalDurasi);
  el.infoSlotTerpilih.textContent = rentangAktif || "Tidak tersedia";
  el.ringkasanJamSesi.textContent = rentangAktif || "-";

  el.gridSlot.innerHTML = "";
  el.infoSlotPeringatan.innerHTML = "";
  el.catatanSlot.classList.add("tersembunyi");

  if (!hasil.adaTersedia) {
    el.gridSlot.classList.add("tersembunyi");
    el.infoSlotPeringatan.classList.remove("tersembunyi");

    const teksInfo = document.createElement("span");
    teksInfo.innerHTML = `<strong>Tidak bisa dipesan:</strong> ${hasil.pesan}`;
    el.infoSlotPeringatan.appendChild(teksInfo);

    const terdekat = cariTanggalTersediaTerdekat(new Date(), totalDurasi, false);
    if (terdekat && terdekat.tanggalIso !== tanggalIso) {
      const tombolLompat = document.createElement("button");
      tombolLompat.type = "button";
      tombolLompat.className = "tautan-kecil";
      tombolLompat.textContent = `Pilih ${formatTanggalSingkat(terdekat.tanggalIso)}`;
      tombolLompat.addEventListener("click", () => {
        el.inputTanggal.value = terdekat.tanggalIso;
        slotAktifMenit = terdekat.slotPertamaMenit;
        el.pesanValidasi.textContent = "";
        perbaruiSemuaJadwalDanRingkasan();
      });
      el.infoSlotPeringatan.appendChild(tombolLompat);
    }

    el.tombolKirimWa.disabled = true;
    return;
  }

  el.infoSlotPeringatan.classList.add("tersembunyi");
  el.gridSlot.classList.remove("tersembunyi");
  el.tombolKirimWa.disabled = false;

  hasil.slots.forEach((slot) => {
    const aktif = !slot.disabled && slot.mulai === slotAktifMenit;
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = aktif ? "tombol-slot aktif" : "tombol-slot";
    tombol.disabled = slot.disabled;
    tombol.setAttribute("aria-pressed", String(aktif));

    const spanJam = document.createElement("span");
    spanJam.className = "slot-jam";
    spanJam.textContent = slot.label;
    tombol.appendChild(spanJam);

    if (slot.disabled && slot.alasan) {
      const spanKet = document.createElement("span");
      spanKet.className = "slot-ket";
      spanKet.textContent = slot.alasan;
      tombol.appendChild(spanKet);
    }

    if (!slot.disabled) {
      tombol.addEventListener("click", () => {
        slotAktifMenit = slot.mulai;
        el.pesanValidasi.textContent = "";
        renderSlot();
        perbaruiPratinjau();
      });
    }

    el.gridSlot.appendChild(tombol);
  });

  if (hasil.jumlahMelebihiTutup > 0 && totalDurasi > 0) {
    el.catatanSlot.textContent = `Beberapa slot sore/malam dinonaktifkan karena estimasi sesi ${totalDurasi} menit melewati jam tutup ${menitKeJamTitik(hasil.menitTutup)} WIB.`;
    el.catatanSlot.classList.remove("tersembunyi");
  }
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
}

function perbaruiSemuaJadwalDanRingkasan() {
  perbaruiRingkasan();
  renderSlot();
  perbaruiPratinjau();
}

function mulai() {
  const sekarang = new Date();
  const hariIniIso = tanggalLokalIso(sekarang);
  const batasMaksIso = tanggalLokalIso(tambahHari(sekarang, BATAS_HARI_RESERVASI));

  el.inputTanggal.min = hariIniIso;
  el.inputTanggal.max = batasMaksIso;

  const { totalDurasi } = hitungTotal();
  const jadwalAwal = cariTanggalTersediaTerdekat(sekarang, totalDurasi, false);
  if (jadwalAwal) {
    el.inputTanggal.value = jadwalAwal.tanggalIso;
    slotAktifMenit = jadwalAwal.slotPertamaMenit;
  } else {
    el.inputTanggal.value = hariIniIso;
    slotAktifMenit = null;
  }

  renderJadwalOperasional();
  perbaruiStatusStudioLive();
  setInterval(() => {
    perbaruiStatusStudioLive();
    renderSlot();
    perbaruiPratinjau();
  }, 60000);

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
    perbaruiSemuaJadwalDanRingkasan();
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

  el.inputTanggal.addEventListener("change", () => {
    el.pesanValidasi.textContent = "";
    renderSlot();
    perbaruiPratinjau();
  });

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

    if (!hasilSlotTerakhir || !hasilSlotTerakhir.adaTersedia || slotAktifMenit === null) {
      el.pesanValidasi.textContent = "Pilih tanggal dan slot waktu yang masih tersedia.";
      return;
    }

    if (!el.inputNama.value.trim()) {
      el.pesanValidasi.textContent = "Isi nama pemesan sebelum mengirim ke WhatsApp.";
      el.inputNama.focus();
      return;
    }

    el.pesanValidasi.textContent = "";
    const teks = encodeURIComponent(susunPesanWhatsapp());
    window.open(`https://wa.me/${NOMOR_WA_STUDIO}?text=${teks}`, "_blank", "noopener");
  });

  renderLayanan();
  renderKapster();
  perbaruiSemuaJadwalDanRingkasan();
}

mulai();
