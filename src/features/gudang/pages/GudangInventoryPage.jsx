import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/toast";
import {
  Package,
  PlusCircle,
  Search,
  RefreshCw,
  AlertTriangle,
  Clock,
  History,
  Layers,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { gudangService } from "../service/gudangService";
import {
  GUDANG_KATEGORI_OPTIONS,
  INITIAL_STOCK_IN_FORM,
} from "../utils/gudangConstants";
import { MasterStokTable } from "../components/MasterStokTable";
import { GudangInputModal } from "../components/GudangInputModal";
import { GudangLogsTable } from "../components/GudangLogsTable";
import {
  EditBarangModal,
  PemusnahanModal,
} from "../components/GudangActionModals";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100, "all"];

export default function GudangInventoryPage() {
  const { hasRole } = useAuth();
  const canManage = hasRole("admin", "bmn");

  const [activeTab, setActiveTab] = useState("stok"); // "stok" | "logs" | "pemusnahan"

  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterKategori, setFilterKategori] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_STOCK_IN_FORM);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    nama_barang: "",
    no_bmn: "",
    instalasi: "",
    merk: "",
    suhu_simpan: "",
    supplier: "",
    kategori: "BARANG_UMUM",
    satuan: "",
    stok_minimum: 5,
  });

  const [isDestroyOpen, setIsDestroyOpen] = useState(false);
  const [destroyTarget, setDestroyTarget] = useState(null);
  const [destroyForm, setDestroyForm] = useState({
    lot_id: "",
    jumlah: "",
    catatan: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const notify = (type, title, description) => {
    if (typeof toast.add === "function") {
      toast.add({ type, title, description });
    } else {
      toast({
        variant: type === "error" ? "destructive" : "default",
        title,
        description,
      });
    }
  };

  const fetchMasterStok = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gudangService.getMasterStok({
        kategori: filterKategori,
      });
      if (res.data.success) setItems(res.data.data || []);
    } catch (error) {
      notify("error", "Error", "Gagal memuat data master stok gudang");
    } finally {
      setLoading(false);
    }
  }, [filterKategori]);

  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const res = await gudangService.getLogs({ limit: 1000 });
      if (res.data.success) setLogs(res.data.data || []);
    } catch (error) {
      notify("error", "Error", "Gagal memuat riwayat log mutasi gudang");
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    fetchMasterStok();
  }, [fetchMasterStok]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Reset halaman ke 1 saat filter / tab / pageSize berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterKategori, pageSize, activeTab]);

  // Summary Cards (5 Cards termasuk Barang Dimusnahkan)
  const summaryStats = useMemo(() => {
    let lowStockCount = 0;
    let expAlertCount = 0;
    let totalPemusnahanQty = 0;

    items.forEach((it) => {
      if (Number(it.stok_saat_ini || 0) <= Number(it.stok_minimum || 0)) {
        lowStockCount += 1;
      }
      (it.lots || []).forEach((l) => {
        if (l.is_expired || l.is_near_expired) expAlertCount += 1;
      });
      totalPemusnahanQty += Number(it.total_pemusnahan || 0);
    });

    const pemusnahanLogs = logs.filter(
      (l) => l.jenis_transaksi === "RUSAK_EXPIRED",
    );

    return {
      totalItems: items.length,
      lowStockCount,
      expAlertCount,
      totalPemusnahanQty,
      pemusnahanCount: pemusnahanLogs.length,
      totalLogs: logs.length,
    };
  }, [items, logs]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (it) =>
        it.nama_barang?.toLowerCase().includes(q) ||
        it.kode_barang?.toLowerCase().includes(q) ||
        it.no_bmn?.toLowerCase().includes(q) ||
        it.instalasi?.toLowerCase().includes(q) ||
        it.lots?.some(
          (l) =>
            l.no_lot?.toLowerCase().includes(q) ||
            l.no_bmn?.toLowerCase().includes(q),
        ),
    );
  }, [items, searchQuery]);

  const pemusnahanLogs = useMemo(
    () => logs.filter((l) => l.jenis_transaksi === "RUSAK_EXPIRED"),
    [logs],
  );

  // Helper Pagination untuk semua data
  const paginate = (list) => {
    if (pageSize === "all") return list;
    const size = Number(pageSize);
    const start = (currentPage - 1) * size;
    return list.slice(start, start + size);
  };

  const getTotalPages = (len) =>
    pageSize === "all" ? 1 : Math.max(1, Math.ceil(len / Number(pageSize)));

  const paginatedItems = useMemo(
    () => paginate(filteredItems),
    [filteredItems, pageSize, currentPage],
  );
  const paginatedLogs = useMemo(
    () => paginate(logs),
    [logs, pageSize, currentPage],
  );
  const paginatedPemusnahan = useMemo(
    () => paginate(pemusnahanLogs),
    [pemusnahanLogs, pageSize, currentPage],
  );

  const activeTotalCount =
    activeTab === "stok"
      ? filteredItems.length
      : activeTab === "logs"
        ? logs.length
        : pemusnahanLogs.length;
  const totalPages = getTotalPages(activeTotalCount);

  const handleRefreshAll = () => {
    fetchMasterStok();
    fetchLogs();
  };

  const handleSubmitStockIn = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await gudangService.stockIn(form);
      notify(
        "success",
        "Berhasil",
        "Data barang masuk gudang berhasil dicatat",
      );
      setIsModalOpen(false);
      setForm(INITIAL_STOCK_IN_FORM);
      handleRefreshAll();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menyimpan barang masuk",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (item) => {
    setEditTarget(item);
    setEditForm({
      nama_barang: item.nama_barang || "",
      no_bmn: item.no_bmn || "",
      instalasi: item.instalasi || "",
      merk: item.merk || "",
      suhu_simpan: item.suhu_simpan || "",
      supplier: item.supplier || "",
      kategori: item.kategori || "BARANG_UMUM",
      satuan: item.satuan || "",
      stok_minimum: item.stok_minimum ?? 5,
    });
    setIsEditOpen(true);
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setIsSubmitting(true);
    try {
      await gudangService.updateBarang(editTarget.id, editForm);
      notify("success", "Berhasil", "Data barang berhasil diperbarui");
      setIsEditOpen(false);
      fetchMasterStok();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal memperbarui data barang",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDestroy = (item) => {
    setDestroyTarget(item);
    const firstLot = (item.lots || []).find((l) => Number(l.stok_lot) > 0);
    setDestroyForm({
      lot_id: firstLot ? String(firstLot.id) : "",
      jumlah: "",
      catatan: "",
    });
    setIsDestroyOpen(true);
  };

  const handleSubmitDestroy = async (e) => {
    e.preventDefault();
    if (!destroyTarget) return;
    setIsSubmitting(true);
    try {
      await gudangService.adjustStock({
        gudang_id: destroyTarget.id,
        lot_id: destroyForm.lot_id ? Number(destroyForm.lot_id) : null,
        jenis_transaksi: "RUSAK_EXPIRED",
        jumlah: Number(destroyForm.jumlah),
        catatan: destroyForm.catatan,
      });
      notify(
        "success",
        "Berhasil",
        "Pemusnahan barang berhasil dicatat ke Log Pemusnahan",
      );
      setIsDestroyOpen(false);
      handleRefreshAll();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal mencatat pemusnahan barang",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    const ok = window.confirm(
      `Yakin ingin menghapus/menonaktifkan "${item.nama_barang}" dari Master Stok?`,
    );
    if (!ok) return;
    try {
      await gudangService.deleteBarang(item.id);
      notify("success", "Berhasil", `"${item.nama_barang}" telah dihapus`);
      handleRefreshAll();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menghapus barang",
      );
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2.5">
            <Package className="text-[#07b8a3]" size={26} />
            Manajemen Gudang BMN
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Master stok, edit/hapus, pemusnahan barang, multi-sumber perolehan,
            dan riwayat log mutasi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleRefreshAll}
            className="h-10 text-xs font-bold"
          >
            <RefreshCw size={15} className="mr-1.5" /> Refresh
          </Button>
          {canManage && (
            <Button
              onClick={() => {
                setForm(INITIAL_STOCK_IN_FORM);
                setIsModalOpen(true);
              }}
              className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold h-10 px-4"
            >
              <PlusCircle size={17} className="mr-1.5" /> Input Barang Masuk
            </Button>
          )}
        </div>
      </div>

      {/* 5 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-bold text-slate-500 uppercase">
                Total Katalog
              </p>
              <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">
                {summaryStats.totalItems}
              </h3>
              <p className="text-[10px] text-slate-400">Item aktif</p>
            </div>
            <div className="p-2.5 rounded-xl bg-teal-50 text-[#07b8a3]">
              <Layers size={18} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-bold text-slate-500 uppercase">
                Stok Menipis
              </p>
              <h3 className="text-2xl font-extrabold text-amber-600 mt-0.5">
                {summaryStats.lowStockCount}
              </h3>
              <p className="text-[10px] text-slate-400">Perlu order</p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle size={18} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-bold text-slate-500 uppercase">
                Near Exp / Exp
              </p>
              <h3 className="text-2xl font-extrabold text-orange-600 mt-0.5">
                {summaryStats.expAlertCount}
              </h3>
              <p className="text-[10px] text-slate-400">Lot &le; 60 hari</p>
            </div>
            <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600">
              <Clock size={18} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-rose-200 shadow-sm bg-rose-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-bold text-rose-700 uppercase">
                Dimusnahkan
              </p>
              <h3 className="text-2xl font-extrabold text-rose-700 mt-0.5">
                {summaryStats.totalPemusnahanQty}
              </h3>
              <p className="text-[10px] text-rose-500">
                {summaryStats.pemusnahanCount} transaksi
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700">
              <Trash2 size={18} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-bold text-slate-500 uppercase">
                Total Mutasi
              </p>
              <h3 className="text-2xl font-extrabold text-sky-700 mt-0.5">
                {summaryStats.totalLogs}
              </h3>
              <p className="text-[10px] text-slate-400">Semua log</p>
            </div>
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700">
              <History size={18} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigasi + Filter Jumlah Data (10, 25, 50, 100, Semua) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab("stok")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "stok"
                ? "bg-[#07b8a3] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Master Stok
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "logs"
                ? "bg-[#07b8a3] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <History size={14} /> Log Distribusi
          </button>
          <button
            onClick={() => setActiveTab("pemusnahan")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "pemusnahan"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-rose-700 hover:bg-rose-50"
            }`}
          >
            <Trash2 size={14} /> Log Pemusnahan ({summaryStats.pemusnahanCount})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">Tampilkan:</span>
          <select
            value={pageSize}
            onChange={(e) =>
              setPageSize(
                e.target.value === "all" ? "all" : Number(e.target.value),
              )
            }
            className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700"
          >
            {PAGE_SIZE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? "Semua Data" : `${opt} Data`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Konten Tab */}
      {activeTab === "stok" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[260px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                placeholder="Cari nama barang, kode, instalasi, No. BMN, atau No. Lot..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white text-xs"
              />
            </div>
            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="h-10 rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              <option value="all">Semua Kategori</option>
              {GUDANG_KATEGORI_OPTIONS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              Memuat data Master Stok Gudang...
            </div>
          ) : (
            <MasterStokTable
              items={paginatedItems}
              canManage={canManage}
              onEdit={handleOpenEdit}
              onDestroy={handleOpenDestroy}
              onDelete={handleDelete}
            />
          )}
        </div>
      )}

      {activeTab === "logs" && (
        <GudangLogsTable logs={paginatedLogs} loading={loadingLogs} />
      )}

      {activeTab === "pemusnahan" && (
        <GudangLogsTable logs={paginatedPemusnahan} loading={loadingLogs} />
      )}

      {/* Footer Pagination */}
      {pageSize !== "all" && activeTotalCount > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
          <span>
            Menampilkan{" "}
            <b>
              {Math.min(
                (currentPage - 1) * Number(pageSize) + 1,
                activeTotalCount,
              )}
            </b>{" "}
            -{" "}
            <b>{Math.min(currentPage * Number(pageSize), activeTotalCount)}</b>{" "}
            dari <b>{activeTotalCount}</b> data
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="h-8 text-xs"
            >
              Sebelumnya
            </Button>
            <span className="px-2 font-bold">
              Hal {currentPage} / {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="h-8 text-xs"
            >
              Berikutnya
            </Button>
          </div>
        </div>
      )}

      {/* Modals */}
      <GudangInputModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        existingItems={items}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmitStockIn}
        isSubmitting={isSubmitting}
      />
      <EditBarangModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        form={editForm}
        setForm={setEditForm}
        onSubmit={handleSubmitEdit}
        isSubmitting={isSubmitting}
      />
      <PemusnahanModal
        open={isDestroyOpen}
        onOpenChange={setIsDestroyOpen}
        item={destroyTarget}
        form={destroyForm}
        setForm={setDestroyForm}
        onSubmit={handleSubmitDestroy}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
