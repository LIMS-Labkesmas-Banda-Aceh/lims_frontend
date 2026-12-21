export const GUDANG_KATEGORI_OPTIONS = [
  { value: "REAGEN", label: "Reagen Laboratorium" },
  { value: "MEDIA", label: "Media Mikrobiologi" },
  { value: "BMHP", label: "BMHP / APD (Handscoon, Masker, Spuit, dll)" },
  { value: "BAHAN_KIMIA", label: "Bahan Kimia / Pelarut" },
  { value: "BARANG_UMUM", label: "Barang Umum / Perlengkapan Lainnya" },
];

export const SUMBER_PEROLEHAN_OPTIONS = [
  { value: "STOK_AWAL", label: "Stok Awal" },
  { value: "PEMBELIAN", label: "Pembelian / Pengadaan" },
  { value: "HIBAH", label: "Hibah" },
  { value: "TITIPAN_DAERAH", label: "Titipan Daerah" },
];

export const INSTALASI_SUGGESTIONS = [
  "Instalasi Patologi Klinik",
  "Instalasi Kesehatan Lingkungan",
  "Instalasi Mikrobiologi",
  "Instalasi Biologi Molekuler / Imunologi",
  "Tim Kerja (Timker)",
  "Administrasi Umum (Adum)",
  "Sampling / Pengambilan Sampel",
  "K3",
  "Umum / Semua Instalasi",
];

export const SUHU_SIMPAN_SUGGESTIONS = [
  "Suhu Ruang (15°C - 25°C)",
  "Chiller / Kulkas (2°C - 8°C)",
  "Freezer (-20°C)",
  "Deep Freezer (-80°C)",
  "Sejuk & Kering (< 30°C)",
];

export const INITIAL_STOCK_IN_FORM = {
  gudang_id: null,
  nama_barang: "",
  kategori: "BARANG_UMUM",
  instalasi: "",
  merk: "",
  suhu_simpan: "",
  supplier: "",
  satuan: "",
  stok_minimum: 5,
  no_bmn: "",
  no_lot: "",
  tgl_kedaluwarsa: "",
  sumber_perolehan: "PEMBELIAN",
  jumlah: "",
  tgl_masuk: new Date().toISOString().split("T")[0],
  keterangan: "",
};
