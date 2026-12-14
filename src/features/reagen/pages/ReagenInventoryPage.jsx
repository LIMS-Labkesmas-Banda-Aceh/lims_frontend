import React, { useState, useEffect, useCallback, useMemo } from "react";
import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-toastify";
import {
  Package,
  PlusCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  Search,
  History,
  FileSpreadsheet,
  SlidersHorizontal,
  Layers,
  Calendar,
  Building2,
  UserCheck,
  Loader2,
  Printer,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const KATEGORI_OPTIONS = [
  { value: "REAGEN", label: "Reagen" },
  { value: "MEDIA", label: "Media Mikrobiologi" },
  { value: "BMHP", label: "BMHP (Bahan Medis Habis Pakai)" },
];

const BAGIAN_SUGGESTIONS = [
  "Instalasi Patologi Klinik",
  "Instalasi Kesehatan Lingkungan",
  "Instalasi Mikrobiologi",
  "Instalasi Biologi Molekuler / Imunologi",
  "Tim Kerja (Timker)",
  "Administrasi Umum (Adum)",
  "Sampling / Pengambilan Sampel",
];

const formatDateID = (dateVal) => {
  if (!dateVal) return "-";
  return new Date(dateVal).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTimeID = (dateVal) => {
  if (!dateVal) return "-";
  return new Date(dateVal).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ReagenInventoryPage() {
  const { hasRole } = useAuth();
  const canManageWarehouse = hasRole("admin", "bmn");

  const [activeTab, setActiveTab] = useState("stok"); // stok | logs | recap
  const [loading, setLoading] = useState(true);

  // Master & Stok Data
  const [items, setItems] = useState([]);
  const [instalasiList, setInstalasiList] = useState([]);
  const [alerts, setAlerts] = useState({
    low_stock_count: 0,
    expiring_batch_count: 0,
    low_stock_items: [],
    expiring_batches: [],
  });

  // Filters Stok
  const [searchQuery, setSearchQuery] = useState("");
  const [filterInstalasi, setFilterInstalasi] = useState("all");
  const [filterKategori, setFilterKategori] = useState("all");

  // Logs & Recap State
  const [logs, setLogs] = useState([]);
  const [logTypeFilter, setLogTypeFilter] = useState("all");
  const [recapData, setRecapData] = useState(null);
  const [recapFilter, setRecapFilter] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    bagian_instalasi: "all",
    kategori: "all",
  });

  // Modals State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forms
  const [createForm, setCreateForm] = useState({
    kode_reagen: "",
    nama_reagen: "",
    merk: "",
    kategori: "REAGEN",
    satuan: "Kit",
    instalasi_id: "",
    stok_minimum: "5",
    stok_awal: "0",
    no_lot: "",
    tgl_kedaluwarsa: "",
    keterangan: "",
  });

  const [stockInForm, setStockInForm] = useState({
    no_lot: "",
    tgl_kedaluwarsa: "",
    tgl_masuk: new Date().toISOString().split("T")[0],
    jumlah: "",
    keterangan: "",
  });

  const [withdrawForm, setWithdrawForm] = useState({
    batch_id: "",
    jumlah: "",
    nama_pengambil: "",
    bagian_instalasi: "",
    catatan: "",
  });

  const [adjustForm, setAdjustForm] = useState({
    batch_id: "",
    jenis_transaksi: "RUSAK_EXPIRED",
    jumlah: "",
    catatan: "",
  });

  const notify = (type, title, description) => {
    if (typeof toast.add === "function") {
      toast.add({ type, title, description });
    } else if (type === "error") {
      toast.error(description || title);
    } else {
      toast.success(description || title);
    }
  };

  const fetchInventoryData = useCallback(async () => {
    setLoading(true);
    try {
      const [resItems, resAlerts, resIns] = await Promise.all([
        api.get("/reagen", {
          params: {
            instalasi_id: filterInstalasi,
            kategori: filterKategori,
          },
        }),
        api.get("/reagen/alerts", { params: { days: 60 } }),
        api.get("/master/instalasi"),
      ]);

      if (resItems.data.success) setItems(resItems.data.data || []);
      if (resAlerts.data.success) setAlerts(resAlerts.data.data);
      if (resIns.data.success) setInstalasiList(resIns.data.data || []);
    } catch (error) {
      console.error("Gagal memuat data gudang:", error);
      notify("error", "Error", "Gagal memuat data inventaris gudang");
    } finally {
      setLoading(false);
    }
  }, [filterInstalasi, filterKategori]);

  const fetchLogsData = useCallback(async () => {
    try {
      const res = await api.get("/reagen/logs", {
        params: { jenis_transaksi: logTypeFilter, limit: 150 },
      });
      if (res.data.success) setLogs(res.data.data || []);
    } catch (error) {
      console.error("Gagal memuat riwayat mutasi:", error);
    }
  }, [logTypeFilter]);

  const fetchRecapData = useCallback(async () => {
    try {
      const res = await api.get("/reagen/recap", { params: recapFilter });
      if (res.data.success) setRecapData(res.data.data);
    } catch (error) {
      console.error("Gagal memuat rekap gudang:", error);
    }
  }, [recapFilter]);

  useEffect(() => {
    fetchInventoryData();
  }, [fetchInventoryData]);

  useEffect(() => {
    if (activeTab === "logs") fetchLogsData();
    if (activeTab === "recap") fetchRecapData();
  }, [activeTab, fetchLogsData, fetchRecapData]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (i) =>
        i.nama_reagen?.toLowerCase().includes(q) ||
        i.kode_reagen?.toLowerCase().includes(q) ||
        i.merk?.toLowerCase().includes(q) ||
        i.batches?.some((b) => b.no_lot?.toLowerCase().includes(q)),
    );
  }, [items, searchQuery]);

  // --- HANDLERS SUBMIT ---
  const handleCreateReagen = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post("/reagen", createForm);
      notify(
        "success",
        "Berhasil",
        "Katalog barang/reagen berhasil ditambahkan",
      );
      setIsCreateModalOpen(false);
      setCreateForm({
        kode_reagen: "",
        nama_reagen: "",
        merk: "",
        kategori: "REAGEN",
        satuan: "Kit",
        instalasi_id: "",
        stok_minimum: "5",
        stok_awal: "0",
        no_lot: "",
        tgl_kedaluwarsa: "",
        keterangan: "",
      });
      fetchInventoryData();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menambah katalog barang",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStockIn = (item) => {
    setSelectedItem(item);
    setStockInForm({
      no_lot: "",
      tgl_kedaluwarsa: "",
      tgl_masuk: new Date().toISOString().split("T")[0],
      jumlah: "",
      keterangan: "",
    });
    setIsStockInModalOpen(true);
  };

  const handleStockInSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setIsSubmitting(true);
    try {
      await api.post(`/reagen/${selectedItem.id}/stock-in`, stockInForm);
      notify(
        "success",
        "Stok Masuk",
        "Penerimaan stok gudang berhasil dicatat",
      );
      setIsStockInModalOpen(false);
      fetchInventoryData();
      if (activeTab === "logs") fetchLogsData();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menyimpan stok masuk",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenWithdraw = (item) => {
    setSelectedItem(item);
    setWithdrawForm({
      batch_id: item.batches?.[0]?.id ? String(item.batches[0].id) : "",
      jumlah: "",
      nama_pengambil: "",
      bagian_instalasi: item.master_instalasi?.nama_instalasi || "",
      catatan: "",
    });
    setIsWithdrawModalOpen(true);
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setIsSubmitting(true);
    try {
      await api.post(`/reagen/${selectedItem.id}/withdraw`, withdrawForm);
      notify(
        "success",
        "Pengambilan Dicatat",
        `Pengambilan barang oleh ${withdrawForm.nama_pengambil} berhasil disimpan`,
      );
      setIsWithdrawModalOpen(false);
      fetchInventoryData();
      if (activeTab === "logs") fetchLogsData();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal mencatat pengambilan barang",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenAdjust = (item) => {
    setSelectedItem(item);
    setAdjustForm({
      batch_id: item.batches?.[0]?.id ? String(item.batches[0].id) : "",
      jenis_transaksi: "RUSAK_EXPIRED",
      jumlah: "",
      catatan: "",
    });
    setIsAdjustModalOpen(true);
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setIsSubmitting(true);
    try {
      await api.post(`/reagen/${selectedItem.id}/adjust`, adjustForm);
      notify("success", "Berhasil", "Penyesuaian stok berhasil disimpan");
      setIsAdjustModalOpen(false);
      fetchInventoryData();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menyesuaikan stok",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportRecapCSV = () => {
    if (!recapData) return;
    const headers = [
      "Tanggal",
      "Jenis Transaksi",
      "Kode Barang",
      "Nama Reagen/BMHP",
      "Merk",
      "No. Lot",
      "Jumlah",
      "Satuan",
      "Nama Pengambil",
      "Bagian / Instalasi",
      "Petugas Gudang",
      "Keterangan",
    ];
    const rows = recapData.logs.map((l) => [
      formatDateTimeID(l.created_at),
      l.jenis_transaksi,
      l.master_reagen?.kode_reagen || "-",
      `"${(l.master_reagen?.nama_reagen || "-").replace(/"/g, '""')}"`,
      `"${(l.master_reagen?.merk || "-").replace(/"/g, '""')}"`,
      l.reagen_batch?.no_lot || "-",
      l.jumlah,
      l.master_reagen?.satuan || "-",
      `"${(l.nama_pengambil || "-").replace(/"/g, '""')}"`,
      `"${(l.bagian_instalasi || "-").replace(/"/g, '""')}"`,
      `"${(l.users?.fullname || l.users?.username || "-").replace(/"/g, '""')}"`,
      `"${(l.catatan || "-").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Rekap_Gudang_Reagen_${recapFilter.startDate}_sd_${recapFilter.endDate}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER & ACTION BUTTON */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2.5">
            <Package className="text-[#07b8a3]" size={26} />
            Gudang Reagen, Media & BMHP
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manajemen stok gudang, pencatatan pengambilan barang pegawai per
            instalasi/bagian, dan rekapitulasi mutasi.
          </p>
        </div>

        {canManageWarehouse && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold h-10 px-4 shadow-sm"
          >
            <PlusCircle size={18} className="mr-2" /> Tambah Katalog Barang
          </Button>
        )}
      </div>

      {/* RINGKASAN & PERINGATAN GUDANG */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500">Total Katalog</p>
              <h3 className="text-2xl font-extrabold text-slate-800 mt-1">
                {items.length}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Item aktif di gudang
              </p>
            </div>
            <div className="p-3 rounded-xl bg-teal-50 text-[#07b8a3]">
              <Layers size={22} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500">Stok Menipis</p>
              <h3 className="text-2xl font-extrabold text-amber-600 mt-1">
                {alerts.low_stock_count}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Di bawah batas minimum
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle size={22} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500">
                Hampir / Sudah Expired
              </p>
              <h3 className="text-2xl font-extrabold text-red-600 mt-1">
                {alerts.expiring_batch_count}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Batch dalam 60 hari
              </p>
            </div>
            <div className="p-3 rounded-xl bg-red-50 text-red-600">
              <Calendar size={22} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500">Hak Akses Anda</p>
              <h3 className="text-base font-extrabold text-slate-800 mt-1">
                {canManageWarehouse ? "BMN" : "Mode Lihat"}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {canManageWarehouse
                  ? "Dapat input masuk & keluar"
                  : "Hanya melihat stok & rekap"}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <UserCheck size={22} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* NAVIGASI TAB */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab("stok")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === "stok"
              ? "bg-[#07b8a3] text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Package size={15} /> Daftar Stok Gudang
        </button>

        <button
          onClick={() => setActiveTab("logs")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === "logs"
              ? "bg-[#07b8a3] text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <History size={15} /> Riwayat Pengambilan & Masuk
        </button>

        <button
          onClick={() => setActiveTab("recap")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === "recap"
              ? "bg-[#07b8a3] text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <FileSpreadsheet size={15} /> Rekapitulasi Gudang
        </button>
      </div>

      {/* ================= TAB 1: DAFTAR STOK GUDANG ================= */}
      {activeTab === "stok" && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 space-y-4">
            {/* Filter Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2 relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  placeholder="Cari nama reagen, merk, kode barang, atau No. Lot..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-slate-50 focus:bg-white"
                />
              </div>

              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className="h-10 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
              >
                <option value="all">Semua Kategori</option>
                {KATEGORI_OPTIONS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>

              <select
                value={filterInstalasi}
                onChange={(e) => setFilterInstalasi(e.target.value)}
                className="h-10 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
              >
                <option value="all">Semua Instalasi</option>
                {instalasiList.map((ins) => (
                  <option key={ins.id} value={ins.id}>
                    {ins.nama_instalasi}
                  </option>
                ))}
              </select>
            </div>

            {/* Tabel Stok */}
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#07b8a3]" />
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                Belum ada data reagen/BMHP yang sesuai filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase text-slate-500">
                      <th className="py-3 px-3">Kode & Nama Barang</th>
                      <th className="py-3 px-3">Merk & Kategori</th>
                      <th className="py-3 px-3">Peruntukan Instalasi</th>
                      <th className="py-3 px-3">
                        Batch / No. Lot Aktif (FEFO)
                      </th>
                      <th className="py-3 px-3 text-right">Total Stok</th>
                      {canManageWarehouse && (
                        <th className="py-3 px-3 text-center">Aksi Gudang</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 px-3">
                          <span className="text-[10px] font-mono font-bold text-[#07b8a3] bg-[#07b8a3]/10 px-1.5 py-0.5 rounded">
                            {item.kode_reagen}
                          </span>
                          <p className="font-bold text-slate-800 mt-1 text-sm">
                            {item.nama_reagen}
                          </p>
                        </td>

                        <td className="py-3 px-3">
                          <p className="font-semibold text-slate-700">
                            {item.merk || "-"}
                          </p>
                          <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {item.kategori}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-slate-600 font-medium">
                          {item.master_instalasi?.nama_instalasi ||
                            "Umum / Semua"}
                        </td>

                        <td className="py-3 px-3">
                          {item.batches?.length > 0 ? (
                            <div className="space-y-1">
                              {item.batches.map((b) => (
                                <div
                                  key={b.id}
                                  className={`text-[11px] px-2 py-1 rounded border flex items-center justify-between gap-2 ${
                                    b.is_expired
                                      ? "bg-red-50 border-red-200 text-red-700"
                                      : b.is_near_expired
                                        ? "bg-amber-50 border-amber-200 text-amber-700"
                                        : "bg-slate-50 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <span className="font-mono font-bold">
                                    Lot: {b.no_lot}
                                  </span>
                                  <span>
                                    Exp: {formatDateID(b.tgl_kedaluwarsa)} (
                                    <b>{b.stok_batch}</b>)
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">
                              Belum ada batch aktif
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 text-right">
                          <span
                            className={`text-sm font-extrabold ${
                              item.is_low_stock
                                ? "text-red-600"
                                : "text-slate-800"
                            }`}
                          >
                            {item.stok_saat_ini} {item.satuan}
                          </span>
                          {item.is_low_stock && (
                            <span className="block text-[10px] font-bold text-red-500">
                              Min: {item.stok_minimum} {item.satuan}
                            </span>
                          )}
                        </td>

                        {canManageWarehouse && (
                          <td className="py-3 px-3">
                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenStockIn(item)}
                                className="h-8 px-2.5 text-[11px] font-bold border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                title="Input Stok Masuk"
                              >
                                <ArrowDownToLine size={13} className="mr-1" />
                                Masuk
                              </Button>

                              <Button
                                size="sm"
                                onClick={() => handleOpenWithdraw(item)}
                                disabled={item.stok_saat_ini <= 0}
                                className="h-8 px-2.5 text-[11px] font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
                                title="Catat Pengambilan Barang Pegawai"
                              >
                                <ArrowUpFromLine size={13} className="mr-1" />
                                Ambil Barang
                              </Button>

                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleOpenAdjust(item)}
                                disabled={item.stok_saat_ini <= 0}
                                className="h-8 px-2 text-slate-400 hover:text-amber-600"
                                title="Penyesuaian / Rusak / Expired"
                              >
                                <SlidersHorizontal size={14} />
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* ================= TAB 2: RIWAYAT KELUAR-MASUK ================= */}
      {activeTab === "logs" && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-slate-800 text-sm">
                Log Mutasi Barang Gudang
              </h3>
              <select
                value={logTypeFilter}
                onChange={(e) => setLogTypeFilter(e.target.value)}
                className="h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
              >
                <option value="all">Semua Transaksi</option>
                <option value="AMBIL_BARANG">
                  Pengambilan Barang (Keluar)
                </option>
                <option value="MASUK">Barang Masuk</option>
                <option value="RUSAK_EXPIRED">Rusak / Expired</option>
                <option value="ADJUSTMENT">Penyesuaian Stok</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase text-slate-500">
                    <th className="py-3 px-3">Waktu</th>
                    <th className="py-3 px-3">Jenis</th>
                    <th className="py-3 px-3">Nama Barang & Lot</th>
                    <th className="py-3 px-3 text-right">Jumlah</th>
                    <th className="py-3 px-3">Pengambil & Bagian/Instalasi</th>
                    <th className="py-3 px-3">Keterangan</th>
                    <th className="py-3 px-3">Petugas Gudang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {logs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-10 text-center text-slate-400"
                      >
                        Belum ada riwayat mutasi barang.
                      </td>
                    </tr>
                  ) : (
                    logs.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                          {formatDateTimeID(l.created_at)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              l.jenis_transaksi === "MASUK"
                                ? "bg-emerald-100 text-emerald-700"
                                : l.jenis_transaksi === "AMBIL_BARANG"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-red-100 text-red-700"
                            }`}
                          >
                            {l.jenis_transaksi}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-800">
                            {l.master_reagen?.nama_reagen}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {l.master_reagen?.merk || "-"} • Lot:{" "}
                            {l.reagen_batch?.no_lot || "-"}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-slate-800">
                          {l.jenis_transaksi === "MASUK" ? "+" : "-"}
                          {l.jumlah} {l.master_reagen?.satuan}
                        </td>
                        <td className="py-3 px-3">
                          {l.nama_pengambil ? (
                            <>
                              <p className="font-bold text-slate-800">
                                {l.nama_pengambil}
                              </p>
                              <p className="text-[11px] text-[#07b8a3] font-semibold">
                                {l.bagian_instalasi}
                              </p>
                            </>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-600 max-w-xs">
                          {l.catatan || "-"}
                        </td>
                        <td className="py-3 px-3 text-slate-500">
                          {l.users?.fullname || l.users?.username || "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ================= TAB 3: REKAPITULASI GUDANG ================= */}
      {activeTab === "recap" && (
        <div className="space-y-5">
          {/* Filter Rekap */}
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-4 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <Label className="text-[11px] font-bold text-slate-600">
                    Dari Tanggal
                  </Label>
                  <Input
                    type="date"
                    value={recapFilter.startDate}
                    onChange={(e) =>
                      setRecapFilter({
                        ...recapFilter,
                        startDate: e.target.value,
                      })
                    }
                    className="h-9 text-xs mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-bold text-slate-600">
                    Sampai Tanggal
                  </Label>
                  <Input
                    type="date"
                    value={recapFilter.endDate}
                    onChange={(e) =>
                      setRecapFilter({
                        ...recapFilter,
                        endDate: e.target.value,
                      })
                    }
                    className="h-9 text-xs mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-bold text-slate-600">
                    Bagian / Instalasi
                  </Label>
                  <Input
                    placeholder="Semua bagian..."
                    value={
                      recapFilter.bagian_instalasi === "all"
                        ? ""
                        : recapFilter.bagian_instalasi
                    }
                    onChange={(e) =>
                      setRecapFilter({
                        ...recapFilter,
                        bagian_instalasi: e.target.value || "all",
                      })
                    }
                    className="h-9 text-xs mt-1 w-48"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => window.print()}
                  className="h-9 text-xs font-bold"
                >
                  <Printer size={14} className="mr-1.5" /> Cetak
                </Button>
                <Button
                  onClick={handleExportRecapCSV}
                  disabled={!recapData?.logs?.length}
                  className="h-9 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
                >
                  <FileSpreadsheet size={14} className="mr-1.5" /> Export CSV /
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>

          {recapData && (
            <>
              {/* Ringkasan Angka Periode */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-slate-200">
                  <CardContent className="p-4">
                    <p className="text-xs font-bold text-slate-500">
                      Total Unit Masuk
                    </p>
                    <h4 className="text-xl font-extrabold text-emerald-600 mt-1">
                      +{recapData.summary.total_masuk}
                    </h4>
                  </CardContent>
                </Card>
                <Card className="border-slate-200">
                  <CardContent className="p-4">
                    <p className="text-xs font-bold text-slate-500">
                      Total Unit Diambil
                    </p>
                    <h4 className="text-xl font-extrabold text-blue-600 mt-1">
                      -{recapData.summary.total_ambil}
                    </h4>
                  </CardContent>
                </Card>
                <Card className="border-slate-200">
                  <CardContent className="p-4">
                    <p className="text-xs font-bold text-slate-500">
                      Frekuensi Pengambilan
                    </p>
                    <h4 className="text-xl font-extrabold text-slate-800 mt-1">
                      {recapData.summary.count_transaksi_ambil} Kali
                    </h4>
                  </CardContent>
                </Card>
                <Card className="border-slate-200">
                  <CardContent className="p-4">
                    <p className="text-xs font-bold text-slate-500">
                      Rusak / Expired
                    </p>
                    <h4 className="text-xl font-extrabold text-red-600 mt-1">
                      {recapData.summary.total_rusak_expired}
                    </h4>
                  </CardContent>
                </Card>
              </div>

              {/* Rekap per Bagian / Instalasi */}
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-5">
                  <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                    <Building2 size={16} className="text-[#07b8a3]" /> Rekap
                    Pengambilan Barang per Bagian / Instalasi
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                          <th className="py-2.5 px-3">Bagian / Instalasi</th>
                          <th className="py-2.5 px-3 text-center">
                            Frekuensi Pengambilan
                          </th>
                          <th className="py-2.5 px-3 text-right">
                            Total Kuantitas Diambil
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {recapData.by_bagian.length === 0 ? (
                          <tr>
                            <td
                              colSpan={3}
                              className="py-6 text-center text-slate-400"
                            >
                              Tidak ada pengambilan barang pada periode ini.
                            </td>
                          </tr>
                        ) : (
                          recapData.by_bagian.map((b, idx) => (
                            <tr key={idx}>
                              <td className="py-2.5 px-3 font-bold text-slate-800">
                                {b.bagian_instalasi}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {b.jumlah_transaksi}x transaksi
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-blue-600">
                                {b.total_item_diambil}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Rekap Kartu Stok per Item */}
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-5">
                  <h4 className="font-bold text-slate-800 text-sm mb-3">
                    Rekap Mutasi per Item Barang
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                          <th className="py-2.5 px-3">Kode</th>
                          <th className="py-2.5 px-3">Nama Barang & Merk</th>
                          <th className="py-2.5 px-3 text-right">Masuk</th>
                          <th className="py-2.5 px-3 text-right">Diambil</th>
                          <th className="py-2.5 px-3 text-right">Rusak/Exp</th>
                          <th className="py-2.5 px-3 text-right">
                            Sisa Stok Akhir
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {recapData.by_item.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="py-6 text-center text-slate-400"
                            >
                              Tidak ada mutasi barang pada periode ini.
                            </td>
                          </tr>
                        ) : (
                          recapData.by_item.map((it) => (
                            <tr key={it.reagen_id}>
                              <td className="py-2.5 px-3 font-mono font-bold text-slate-600">
                                {it.kode_reagen}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="font-bold text-slate-800">
                                  {it.nama_reagen}
                                </span>{" "}
                                <span className="text-slate-400">
                                  ({it.merk})
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-right text-emerald-600 font-bold">
                                +{it.total_masuk}
                              </td>
                              <td className="py-2.5 px-3 text-right text-blue-600 font-bold">
                                -{it.total_ambil}
                              </td>
                              <td className="py-2.5 px-3 text-right text-red-600 font-bold">
                                {it.total_rusak_expired}
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-slate-800">
                                {it.stok_akhir} {it.satuan}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {/* ================= MODAL 1: TAMBAH KATALOG BARU ================= */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800">
              Tambah Katalog Reagen / Media / BMHP
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateReagen} className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">Kategori *</Label>
                <select
                  value={createForm.kategori}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, kategori: e.target.value })
                  }
                  className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold"
                >
                  {KATEGORI_OPTIONS.map((k) => (
                    <option key={k.value} value={k.value}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs font-bold">
                  Kode Barang (Opsional)
                </Label>
                <Input
                  placeholder="Otomatis jika kosong"
                  value={createForm.kode_reagen}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      kode_reagen: e.target.value,
                    })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold">
                Nama Reagen / Media / BMHP *
              </Label>
              <Input
                required
                placeholder="Contoh: Nutrient Agar / Reagen Glukosa / Spuit 3cc"
                value={createForm.nama_reagen}
                onChange={(e) =>
                  setCreateForm({ ...createForm, nama_reagen: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">Merk / Pabrikan</Label>
                <Input
                  placeholder="Contoh: Oxoid, Merck, Bio-Rad"
                  value={createForm.merk}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, merk: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-bold">Satuan *</Label>
                <Input
                  required
                  placeholder="Kit / Botol / Box / Gram / Pcs"
                  value={createForm.satuan}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, satuan: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">
                  Peruntukan Instalasi
                </Label>
                <select
                  value={createForm.instalasi_id}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      instalasi_id: e.target.value,
                    })
                  }
                  className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold"
                >
                  <option value="">Umum / Semua Bagian</option>
                  {instalasiList.map((ins) => (
                    <option key={ins.id} value={ins.id}>
                      {ins.nama_instalasi}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs font-bold">Batas Stok Minimum</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={createForm.stok_minimum}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      stok_minimum: e.target.value,
                    })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            {/* Opsional Stok Awal */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <p className="text-[11px] font-bold text-slate-600">
                Stok Awal Gudang (Opsional)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-[11px]">Jumlah Awal</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={createForm.stok_awal}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        stok_awal: e.target.value,
                      })
                    }
                    className="mt-1 text-xs bg-white"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">No. Lot / Batch</Label>
                  <Input
                    placeholder="LOT-XXXX"
                    value={createForm.no_lot}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, no_lot: e.target.value })
                    }
                    className="mt-1 text-xs bg-white"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Tgl Kedaluwarsa</Label>
                  <Input
                    type="date"
                    value={createForm.tgl_kedaluwarsa}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        tgl_kedaluwarsa: e.target.value,
                      })
                    }
                    className="mt-1 text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Katalog"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL 2: INPUT STOK MASUK ================= */}
      <Dialog open={isStockInModalOpen} onOpenChange={setIsStockInModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800">
              Input Barang Masuk Gudang
            </DialogTitle>
            <p className="text-xs text-slate-500">
              {selectedItem?.nama_reagen} ({selectedItem?.merk || "Tanpa Merk"})
            </p>
          </DialogHeader>
          <form onSubmit={handleStockInSubmit} className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">Nomor Lot / Batch *</Label>
                <Input
                  required
                  placeholder="Contoh: VM98214"
                  value={stockInForm.no_lot}
                  onChange={(e) =>
                    setStockInForm({ ...stockInForm, no_lot: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-bold">
                  Tanggal Kedaluwarsa *
                </Label>
                <Input
                  type="date"
                  required
                  value={stockInForm.tgl_kedaluwarsa}
                  onChange={(e) =>
                    setStockInForm({
                      ...stockInForm,
                      tgl_kedaluwarsa: e.target.value,
                    })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">
                  Jumlah Masuk ({selectedItem?.satuan}) *
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0"
                  value={stockInForm.jumlah}
                  onChange={(e) =>
                    setStockInForm({ ...stockInForm, jumlah: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-bold">Tanggal Masuk</Label>
                <Input
                  type="date"
                  value={stockInForm.tgl_masuk}
                  onChange={(e) =>
                    setStockInForm({
                      ...stockInForm,
                      tgl_masuk: e.target.value,
                    })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold">Keterangan / Sumber</Label>
              <Input
                placeholder="Misal: Pengadaan APBN / Hibah Dinkes"
                value={stockInForm.keterangan}
                onChange={(e) =>
                  setStockInForm({ ...stockInForm, keterangan: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsStockInModalOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Stok Masuk"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL 3: FORM PENGAMBILAN BARANG ================= */}
      <Dialog open={isWithdrawModalOpen} onOpenChange={setIsWithdrawModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800">
              Form Pengambilan Barang Gudang
            </DialogTitle>
            <p className="text-xs text-slate-500">
              <b>{selectedItem?.nama_reagen}</b> • Tersedia:{" "}
              <span className="font-bold text-[#07b8a3]">
                {selectedItem?.stok_saat_ini} {selectedItem?.satuan}
              </span>
            </p>
          </DialogHeader>
          <form onSubmit={handleWithdrawSubmit} className="space-y-3 py-2">
            <div>
              <Label className="text-xs font-bold">
                Nama Pegawai yang Mengambil *
              </Label>
              <Input
                required
                placeholder="Masukkan nama lengkap pegawai..."
                value={withdrawForm.nama_pengambil}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    nama_pengambil: e.target.value,
                  })
                }
                className="mt-1 text-xs"
              />
            </div>

            <div>
              <Label className="text-xs font-bold">
                Bagian / Instalasi / Tim Kerja *
              </Label>
              <Input
                required
                list="bagian-instalasi-list"
                placeholder="Pilih atau ketik bagian/instalasi..."
                value={withdrawForm.bagian_instalasi}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    bagian_instalasi: e.target.value,
                  })
                }
                className="mt-1 text-xs"
              />
              <datalist id="bagian-instalasi-list">
                {BAGIAN_SUGGESTIONS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">
                  Pilih No. Lot / Batch
                </Label>
                <select
                  value={withdrawForm.batch_id}
                  onChange={(e) =>
                    setWithdrawForm({
                      ...withdrawForm,
                      batch_id: e.target.value,
                    })
                  }
                  className="w-full h-10 mt-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold"
                >
                  <option value="">Otomatis (FEFO / Exp Terdekat)</option>
                  {selectedItem?.batches?.map((b) => (
                    <option key={b.id} value={b.id}>
                      Lot {b.no_lot} (Sisa: {b.stok_batch})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label className="text-xs font-bold">
                  Jumlah Diambil ({selectedItem?.satuan}) *
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedItem?.stok_saat_ini}
                  required
                  placeholder="0"
                  value={withdrawForm.jumlah}
                  onChange={(e) =>
                    setWithdrawForm({ ...withdrawForm, jumlah: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold">
                Keterangan / Keperluan Pengambilan *
              </Label>
              <textarea
                required
                rows={3}
                placeholder="Contoh: Kebutuhan pemeriksaan rutin lab mikrobiologi minggu ke-2..."
                value={withdrawForm.catatan}
                onChange={(e) =>
                  setWithdrawForm({ ...withdrawForm, catatan: e.target.value })
                }
                className="w-full mt-1 rounded-md border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07b8a3]"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsWithdrawModalOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
              >
                {isSubmitting ? "Memproses..." : "Catat Pengambilan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL 4: PENYESUAIAN / RUSAK / EXPIRED ================= */}
      <Dialog open={isAdjustModalOpen} onOpenChange={setIsAdjustModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800">
              Penyesuaian Stok / Barang Rusak / Expired
            </DialogTitle>
            <p className="text-xs text-slate-500">
              {selectedItem?.nama_reagen}
            </p>
          </DialogHeader>
          <form onSubmit={handleAdjustSubmit} className="space-y-3 py-2">
            <div>
              <Label className="text-xs font-bold">Jenis Pengurangan</Label>
              <select
                value={adjustForm.jenis_transaksi}
                onChange={(e) =>
                  setAdjustForm({
                    ...adjustForm,
                    jenis_transaksi: e.target.value,
                  })
                }
                className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold"
              >
                <option value="RUSAK_EXPIRED">
                  Barang Rusak / Kedaluwarsa
                </option>
                <option value="ADJUSTMENT">Penyesuaian Stok Opname</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">Batch / No. Lot</Label>
                <select
                  value={adjustForm.batch_id}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, batch_id: e.target.value })
                  }
                  className="w-full h-10 mt-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold"
                >
                  <option value="">-- Pilih Lot --</option>
                  {selectedItem?.batches?.map((b) => (
                    <option key={b.id} value={b.id}>
                      Lot {b.no_lot} (Sisa: {b.stok_batch})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs font-bold">
                  Jumlah ({selectedItem?.satuan}) *
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={adjustForm.jumlah}
                  onChange={(e) =>
                    setAdjustForm({ ...adjustForm, jumlah: e.target.value })
                  }
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold">Alasan / Keterangan *</Label>
              <Input
                required
                placeholder="Contoh: Kemasan bocor / melewati tanggal kedaluwarsa"
                value={adjustForm.catatan}
                onChange={(e) =>
                  setAdjustForm({ ...adjustForm, catatan: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAdjustModalOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Penyesuaian"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
