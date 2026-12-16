import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/toast";
import { Package, PlusCircle, History, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { reagenService } from "../service/reagenService";
import {
  INITIAL_CREATE_FORM,
  createInitialStockInForm,
  createInitialRecapFilter,
} from "../utils/reagenConstants";
import { ReagenSummaryCards } from "../components/ReagenSummaryCards";
import { ReagenStockTab } from "../components/ReagenStockTab";
import { ReagenLogsTab } from "../components/ReagenLogsTab";
import { ReagenRecapTab } from "../components/ReagenRecapTab";
import {
  CreateReagenModal,
  StockInModal,
  WithdrawStockModal,
  AdjustStockModal,
} from "../components/ReagenModals";
import {
  exportGroupedRecapToExcel,
  printGroupedRecapPDF,
} from "../utils/reagenExportUtils";

export default function ReagenInventoryPage() {
  const { hasRole } = useAuth();
  const canManageWarehouse = hasRole("admin", "bmn");

  const [activeTab, setActiveTab] = useState("stok");
  const [loading, setLoading] = useState(true);

  const [items, setItems] = useState([]);
  const [instalasiList, setInstalasiList] = useState([]);
  const [alerts, setAlerts] = useState({
    low_stock_count: 0,
    expiring_batch_count: 0,
    low_stock_items: [],
    expiring_batches: [],
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [filterInstalasi, setFilterInstalasi] = useState("all");
  const [filterKategori, setFilterKategori] = useState("all");

  const [logs, setLogs] = useState([]);
  const [logTypeFilter, setLogTypeFilter] = useState("all");
  const [recapData, setRecapData] = useState(null);
  const [recapFilter, setRecapFilter] = useState(createInitialRecapFilter);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [createForm, setCreateForm] = useState(INITIAL_CREATE_FORM);
  const [stockInForm, setStockInForm] = useState(createInitialStockInForm);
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
    } else {
      toast({
        variant: type === "error" ? "destructive" : "default",
        title,
        description,
      });
    }
  };

  const fetchInventoryData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [resItems, resAlerts, resIns] = await Promise.all([
          reagenService.getInventory({
            instalasi_id: filterInstalasi,
            kategori: filterKategori,
          }),
          reagenService.getAlerts(60),
          reagenService.getInstalasi(),
        ]);

        if (resItems.data.success) setItems(resItems.data.data || []);
        if (resAlerts.data.success) setAlerts(resAlerts.data.data);
        if (resIns.data.success) setInstalasiList(resIns.data.data || []);
      } catch (error) {
        console.error("Gagal memuat data gudang:", error);
        if (!silent) {
          notify("error", "Error", "Gagal memuat data inventaris gudang");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filterInstalasi, filterKategori],
  );

  const fetchLogsData = useCallback(async () => {
    try {
      const res = await reagenService.getLogs({
        jenis_transaksi: logTypeFilter,
        limit: 150,
      });
      if (res.data.success) setLogs(res.data.data || []);
    } catch (error) {
      console.error("Gagal memuat riwayat mutasi:", error);
    }
  }, [logTypeFilter]);

  const fetchRecapData = useCallback(async () => {
    try {
      const res = await reagenService.getRecap(recapFilter);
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

  // AUTO-SYNC REALTIME SETIAP 10 DETIK
  useEffect(() => {
    const timer = setInterval(() => {
      fetchInventoryData(true);
      if (activeTab === "logs") fetchLogsData();
      if (activeTab === "recap") fetchRecapData();
    }, 10000);

    return () => clearInterval(timer);
  }, [activeTab, fetchInventoryData, fetchLogsData, fetchRecapData]);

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

  const handleCreateReagen = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await reagenService.createReagen(createForm);
      notify(
        "success",
        "Berhasil",
        "Katalog barang/reagen berhasil ditambahkan",
      );
      setIsCreateModalOpen(false);
      setCreateForm(INITIAL_CREATE_FORM);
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
      ...createInitialStockInForm(),
      no_bmn: item.no_bmn || "",
      supplier: item.supplier || "",
    });
    setIsStockInModalOpen(true);
  };

  const handleStockInSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setIsSubmitting(true);
    try {
      await reagenService.stockIn(selectedItem.id, stockInForm);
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
      await reagenService.withdrawStock(selectedItem.id, withdrawForm);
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
      await reagenService.adjustStock(selectedItem.id, adjustForm);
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

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsSubmitting(true);
    try {
      await reagenService.deleteReagen(itemToDelete.id);
      notify(
        "success",
        "Dihapus",
        `Barang "${itemToDelete.nama_reagen}" berhasil dihapus dari daftar aktif gudang`,
      );
      setItemToDelete(null);
      fetchInventoryData();
    } catch (error) {
      notify(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menghapus katalog barang",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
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

      <ReagenSummaryCards
        totalItems={items.length}
        alerts={alerts}
        canManageWarehouse={canManageWarehouse}
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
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
          type="button"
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
          type="button"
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

      {activeTab === "stok" && (
        <ReagenStockTab
          loading={loading}
          items={filteredItems}
          instalasiList={instalasiList}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterKategori={filterKategori}
          setFilterKategori={setFilterKategori}
          filterInstalasi={filterInstalasi}
          setFilterInstalasi={setFilterInstalasi}
          canManageWarehouse={canManageWarehouse}
          onOpenStockIn={handleOpenStockIn}
          onOpenWithdraw={handleOpenWithdraw}
          onOpenAdjust={handleOpenAdjust}
          onDeleteItem={(item) => setItemToDelete(item)}
        />
      )}

      {activeTab === "logs" && (
        <ReagenLogsTab
          logs={logs}
          logTypeFilter={logTypeFilter}
          setLogTypeFilter={setLogTypeFilter}
        />
      )}

      {activeTab === "recap" && (
        <ReagenRecapTab
          recapFilter={recapFilter}
          setRecapFilter={setRecapFilter}
          recapData={recapData}
          onPrintPDF={(printConfig) =>
            printGroupedRecapPDF(
              recapData,
              recapFilter.startDate,
              recapFilter.endDate,
              printConfig,
            )
          }
          onExportExcel={(txFilter) =>
            exportGroupedRecapToExcel(
              recapData,
              recapFilter.startDate,
              recapFilter.endDate,
              txFilter,
            )
          }
        />
      )}

      <CreateReagenModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        form={createForm}
        setForm={setCreateForm}
        onSubmit={handleCreateReagen}
        isSubmitting={isSubmitting}
        instalasiList={instalasiList}
      />

      <StockInModal
        open={isStockInModalOpen}
        onOpenChange={setIsStockInModalOpen}
        selectedItem={selectedItem}
        form={stockInForm}
        setForm={setStockInForm}
        onSubmit={handleStockInSubmit}
        isSubmitting={isSubmitting}
      />

      <WithdrawStockModal
        open={isWithdrawModalOpen}
        onOpenChange={setIsWithdrawModalOpen}
        selectedItem={selectedItem}
        form={withdrawForm}
        setForm={setWithdrawForm}
        onSubmit={handleWithdrawSubmit}
        isSubmitting={isSubmitting}
      />

      <AdjustStockModal
        open={isAdjustModalOpen}
        onOpenChange={setIsAdjustModalOpen}
        selectedItem={selectedItem}
        form={adjustForm}
        setForm={setAdjustForm}
        onSubmit={handleAdjustSubmit}
        isSubmitting={isSubmitting}
      />

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={(open) => !open && setItemToDelete(null)}
      >
        <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-slate-800">
              Hapus Barang dari Gudang?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed">
              Anda akan menghapus{" "}
              <strong className="text-slate-800">
                {itemToDelete?.nama_reagen} ({itemToDelete?.kode_reagen})
              </strong>{" "}
              dari daftar stok aktif gudang.
              {Number(itemToDelete?.stok_saat_ini) > 0 && (
                <span className="block mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                  Perhatian: Barang ini masih memiliki sisa stok sebanyak{" "}
                  {itemToDelete?.stok_saat_ini} {itemToDelete?.satuan}. Riwayat
                  mutasi lama tetap tersimpan di laporan.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isSubmitting}
              className="font-bold border-slate-200"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              {isSubmitting ? "Menghapus..." : "Ya, Hapus Barang"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
