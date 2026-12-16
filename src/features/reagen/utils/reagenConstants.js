export const KATEGORI_OPTIONS = [
  { value: "REAGEN", label: "Reagen Laboratorium" },
  { value: "MEDIA", label: "Media Mikrobiologi" },
  { value: "BMHP", label: "BMHP / APD (Handscoon, Masker, Spuit, dll)" },
  { value: "BAHAN_KIMIA", label: "Bahan Kimia / Pelarut" },
  { value: "BARANG_UMUM", label: "Barang Umum / Perlengkapan Lainnya" },
];

export const BAGIAN_SUGGESTIONS = [
  "Instalasi Patologi Klinik",
  "Instalasi Kesehatan Lingkungan",
  "Instalasi Mikrobiologi",
  "Instalasi Biologi Molekuler / Imunologi",
  "Tim Kerja (Timker)",
  "Administrasi Umum (Adum)",
  "Sampling / Pengambilan Sampel",
  "K3",
];

export const SUMBER_PEROLEHAN_OPTIONS = [
  { value: "PEMBELIAN", label: "Pembelian / Pengadaan" },
  { value: "HIBAH", label: "Hibah" },
  { value: "TITIPAN_DAERAH", label: "Titipan Daerah" },
  { value: "STOK_AWAL", label: "Stok Awal" },
];

export const SUHU_SIMPAN_SUGGESTIONS = [
  "Suhu Ruang (15°C - 25°C)",
  "Chiller / Kulkas (2°C - 8°C)",
  "Freezer (-20°C)",
  "Deep Freezer (-80°C)",
  "Sejuk & Kering (< 30°C)",
];

export const TRANSACTION_BADGE_MAP = {
  MASUK: {
    label: "Barang Masuk",
    className: "bg-emerald-100 text-emerald-700",
  },
  AMBIL_BARANG: {
    label: "Ambil Barang",
    className: "bg-blue-100 text-blue-700",
  },
  PEMAKAIAN_UJI: {
    label: "Pemakaian Uji",
    className: "bg-indigo-100 text-indigo-700",
  },
  RUSAK_EXPIRED: {
    label: "Rusak / Expired",
    className: "bg-red-100 text-red-700",
  },
  ADJUSTMENT: {
    label: "Penyesuaian",
    className: "bg-amber-100 text-amber-700",
  },
};

export const INITIAL_CREATE_FORM = {
  kode_reagen: "",
  no_bmn: "",
  nama_reagen: "",
  merk: "",
  suhu_simpan: "",
  supplier: "",
  kategori: "REAGEN",
  satuan: "",
  instalasi_id: "",
  stok_minimum: 5,
  stok_awal: 0,
  sumber_perolehan: "STOK_AWAL",
  no_lot: "",
  tgl_kedaluwarsa: "",
};

export const createInitialStockInForm = () => ({
  no_bmn: "",
  sumber_perolehan: "PEMBELIAN",
  supplier: "",
  no_lot: "",
  tgl_kedaluwarsa: "",
  jumlah: "",
  tgl_masuk: new Date().toISOString().split("T")[0],
  keterangan: "",
});

export const INITIAL_WITHDRAW_FORM = {
  batch_id: "",
  jumlah: "",
  nama_pengambil: "",
  bagian_instalasi: "",
  catatan: "",
};

export const INITIAL_ADJUST_FORM = {
  batch_id: "",
  jenis_transaksi: "RUSAK_EXPIRED",
  jumlah: "",
  catatan: "",
};

export const createInitialRecapFilter = () => ({
  startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .split("T")[0],
  endDate: new Date().toISOString().split("T")[0],
  bagian_instalasi: "all",
  kategori: "all",
});
