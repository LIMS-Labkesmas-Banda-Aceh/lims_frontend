import React, { useState, useEffect, useMemo } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LHUPrintTemplate from "@/components/LHU/LHUPrintTemplate";
import {
  FileCheck,
  Search,
  Loader2,
  CheckCircle2,
  FileText,
  Calendar,
  X,
  Eye,
  RefreshCw,
  User,
  Clock,
  ArrowUpDown,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Microscope,
  Edit2,
  Save,
  XCircle,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  Layers,
  CheckCheck,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { getDisplayRefRange, smartAnalyzeResult } from "../utils/testAnalyzer";

// --- Shadcn UI Components ---
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Helper Adapter Toast untuk Shadcn UI
const showToast = (type, title, description) => {
  if (typeof toast.add === "function") {
    toast.add({
      type,
      title,
      description,
    });
  } else {
    toast({
      variant: type === "error" ? "destructive" : "default",
      title,
      description,
    });
  }
};

export default function ValidationQueue({ onRefreshStats }) {
  const { user, hasRole, isReadOnly: isReadOnlyManager } = useAuth();

  const canValidate = hasRole("validator", "admin") && !isReadOnlyManager;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [previewData, setPreviewData] = useState(null);
  const [processingAcc, setProcessingAcc] = useState(false);

  const [editingTestId, setEditingTestId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  // Helper parser tanggal tangguh
  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const formatted = String(dateStr).trim().replace(" ", "T");
    const d = new Date(formatted);
    return isNaN(d.getTime()) ? null : d;
  };

  // Perhitungan durasi presisi
  const calculateDuration = (start, end, updatedAt) => {
    const startDate = parseDate(start);
    if (!startDate) return "-";

    const endDate = parseDate(end) || parseDate(updatedAt) || new Date();
    const diffMs = endDate.getTime() - startDate.getTime();

    if (diffMs < 60000) return "< 1 menit";

    const totalMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;

    if (hours > 0) return `${hours}j ${mins}m`;
    return `${mins} menit`;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/registrations");
      if (res.data.success) {
        setData(res.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching validation data:", error);
      showToast("error", "Gagal", "Gagal memuat data validasi");
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage, activeTab]);

  const filteredByTab = useMemo(() => {
    const targetStatus = activeTab === "pending" ? "selesai_uji" : "selesai";
    return data.filter((item) => item.status === targetStatus);
  }, [data, activeTab]);

  const processedData = useMemo(() => {
    let filtered = [...filteredByTab];

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          (item.nama_pasien || "").toLowerCase().includes(lower) ||
          (item.no_reg || "").toLowerCase().includes(lower) ||
          (item.no_sampel_lab || "").toLowerCase().includes(lower),
      );
    }

    filtered.sort((a, b) => {
      if (sortBy === "newest")
        return (
          new Date(b.updated_at || b.created_at) -
          new Date(a.updated_at || a.created_at)
        );
      if (sortBy === "oldest")
        return (
          new Date(a.updated_at || a.created_at) -
          new Date(b.updated_at || b.created_at)
        );
      if (sortBy === "name_asc")
        return (a.nama_pasien || "").localeCompare(b.nama_pasien || "");
      return 0;
    });

    return filtered;
  }, [filteredByTab, searchTerm, sortBy]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedData.slice(startIndex, startIndex + itemsPerPage);
  }, [processedData, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage) || 1;

  const handleOpenPreview = async (id) => {
    showToast("info", "Memuat Data", "Memuat rincian data...");
    try {
      const regRes = await api.get(`/registrations/${id}`);
      const testRes = await api.get(`/registrations/${id}/tests`);

      if (regRes.data.success && testRes.data.success) {
        setPreviewData({
          ...regRes.data.data,
          tests: testRes.data.data,
        });
      }
    } catch (error) {
      console.error(error);
      showToast("error", "Gagal", "Gagal memuat detail data");
    }
  };

  const handleStartEdit = (test) => {
    if (!canValidate) {
      showToast(
        "error",
        "Akses Ditolak",
        "Anda tidak memiliki hak untuk mengedit hasil",
      );
      return;
    }
    setEditingTestId(test.id);
    setEditValue(test.nilai);
  };

  const handleCancelEdit = () => {
    setEditingTestId(null);
    setEditValue("");
  };

  const handleSaveEdit = async (testId) => {
    if (!canValidate) return;
    if (!editValue || editValue.trim() === "") {
      showToast("info", "Peringatan", "Nilai tidak boleh kosong");
      return;
    }

    setIsSavingEdit(true);
    try {
      const res = await api.put(`/tests/${testId}/result`, {
        nilai: editValue,
      });

      if (res.data.success) {
        showToast("success", "Berhasil", "Hasil berhasil diperbarui");
        setPreviewData((prev) => ({
          ...prev,
          tests: prev.tests.map((t) =>
            t.id === testId ? { ...t, nilai: editValue } : t,
          ),
        }));
        setEditingTestId(null);
      }
    } catch (error) {
      console.error("Error update test:", error);
      showToast("error", "Gagal", "Gagal mengupdate hasil");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleApprove = async () => {
    if (!canValidate) {
      showToast(
        "error",
        "Akses Ditolak",
        "Anda tidak memiliki hak untuk melakukan ACC final",
      );
      return;
    }
    if (!previewData) return;
    if (editingTestId) {
      showToast("info", "Peringatan", "Selesaikan edit data terlebih dahulu");
      return;
    }

    setProcessingAcc(true);
    try {
      const res = await api.put(`/registrations/${previewData.id}/finalize`);
      if (res.data.success) {
        showToast(
          "success",
          "ACC Final Berhasil",
          "Data berhasil di-ACC Final. LHU siap dicetak.",
        );
      }

      setPreviewData(null);
      fetchData();
      if (onRefreshStats) onRefreshStats();
    } catch (error) {
      console.error(error);
      showToast(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal memproses data",
      );
    } finally {
      setProcessingAcc(false);
    }
  };

  const groupedTests = previewData?.tests
    ?.filter((test) => {
      const paramName = String(test.parameter_name || "")
        .toLowerCase()
        .trim();
      const examName = String(test.pemeriksaan_name || "")
        .toLowerCase()
        .trim();
      const valStr = String(test.nilai || "")
        .toLowerCase()
        .trim();
      return !(
        paramName === examName &&
        (valStr === "lihat parameter" || valStr === "")
      );
    })
    ?.reduce((acc, test) => {
      const groupName =
        test.pemeriksaan_name || "Pemeriksaan Lainnya / Tunggal";
      if (!acc[groupName]) acc[groupName] = [];
      acc[groupName].push(test);
      return acc;
    }, {});

  const pendingCount = data.filter((i) => i.status === "selesai_uji").length;
  const completedCount = data.filter((i) => i.status === "selesai").length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in p-2 md:p-0">
      {/* HEADER UTAMA */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <FileCheck size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 tracking-tight">
              Validasi Final Hasil
            </h2>
            <p className="text-gray-500 text-sm font-medium">
              Tinjau, perbaiki (jika perlu), dan ACC Final hasil uji
              laboratorium.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-40">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <ArrowUpDown size={16} />
            </div>
            <select
              className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-600 appearance-none cursor-pointer hover:bg-gray-50 transition-all"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="name_asc">Nama (A-Z)</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          <div className="relative flex-1 md:w-64 w-full">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari Nama / No. Reg..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all shadow-sm hidden md:block"
            title="Refresh Data"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* TAB NAVIGASI */}
      <div className="flex border-b border-gray-200 bg-white px-6 pt-2 rounded-t-2xl">
        <button
          onClick={() => setActiveTab("pending")}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all ${
            activeTab === "pending"
              ? "border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-xl"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Clock size={16} /> Menunggu Validasi
          <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
            {pendingCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("completed")}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 transition-all ${
            activeTab === "completed"
              ? "border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-xl"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <CheckCheck size={16} /> Riwayat Validasi
          <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700 font-extrabold">
            {completedCount}
          </span>
        </button>
      </div>

      {/* TABEL DATA */}
      <div className="bg-white rounded-b-2xl shadow-sm border border-gray-200 overflow-hidden border-t-0">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Informasi Pasien
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Detail Lab & Waktu
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-20">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-gray-400 text-sm font-medium">
                        Memuat data validasi...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-24">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle2 size={40} className="text-gray-200" />
                      </div>
                      <h3 className="text-gray-800 font-bold">
                        {activeTab === "pending"
                          ? "Semua data tervalidasi"
                          : "Belum ada riwayat validasi"}
                      </h3>
                      <p className="text-gray-400 text-sm mt-1">
                        {searchTerm
                          ? "Tidak ada hasil pencarian."
                          : "Tidak ada data pada kategori ini."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-emerald-50/20 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 border border-gray-200 group-hover:border-emerald-200 transition-all shrink-0">
                          <User size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 leading-tight">
                            {item.nama_pasien}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-mono text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold border border-gray-200">
                              {item.no_reg}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-gray-700 text-xs font-semibold">
                          <Microscope size={14} className="text-emerald-500" />{" "}
                          ID Lab:{" "}
                          <span className="font-mono">
                            {item.no_sampel_lab || "-"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-400 text-[11px]">
                          <Calendar size={12} />
                          {new Date(item.created_at).toLocaleDateString(
                            "id-ID",
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {item.status === "selesai_uji" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wide border bg-blue-50 text-blue-700 border-blue-200">
                          <Clock size={12} /> MENUNGGU VALIDASI
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wide border bg-emerald-50 text-emerald-700 border-emerald-200">
                          <CheckCircle2 size={12} /> Tervalidasi
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleOpenPreview(item.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all active:scale-95 mx-auto text-white ${
                          item.status === "selesai_uji"
                            ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
                            : "bg-gray-600 hover:bg-gray-700 shadow-gray-100"
                        }`}
                      >
                        <Eye size={16} />{" "}
                        {item.status === "selesai_uji"
                          ? "Review & ACC"
                          : "Pratinjau LHU"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && processedData.length > 0 && (
          <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-gray-500">
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
              <span className="whitespace-nowrap">
                Total: {processedData.length} Data
              </span>
              <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
                <span className="text-gray-400 hidden sm:inline">
                  Tampilkan:
                </span>
                <div className="relative">
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="bg-white border border-gray-200 text-gray-700 py-1 pl-2 pr-6 rounded-lg appearance-none cursor-pointer focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                  <ListFilter
                    size={12}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="px-2">
                Halaman {currentPage} dari {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* POPUP MODAL DUA MODE */}
      {previewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* HEADER MODAL */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-emerald-50 shrink-0">
              <div>
                <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                  <FileCheck size={20} className="text-emerald-600" />{" "}
                  {previewData.status === "selesai_uji"
                    ? "Validasi Hasil Uji Laboratorium"
                    : "Pratinjau Dokumen LHU (Riwayat Validasi)"}
                </h3>
                <p className="text-xs text-gray-500">
                  {previewData.status === "selesai_uji"
                    ? "Periksa kesesuaian data sebelum diterbitkan."
                    : "Melihat dokumen LHU resmi yang telah divalidasi."}
                </p>
              </div>
              <button
                onClick={() => {
                  setPreviewData(null);
                  setEditingTestId(null);
                }}
                className="p-2 hover:bg-white rounded-full transition text-gray-500 hover:text-red-500 border border-transparent hover:border-gray-200 hover:shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            {/* BODY MODAL */}
            {previewData.status === "selesai_uji" ? (
              /* MODE 1: ANTRIAN VALIDASI (Tampilan Tabel Interaktif + Koreksi Edit) */
              <div className="flex-1 overflow-y-auto p-6 bg-white space-y-6 custom-scrollbar">
                <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 grid grid-cols-2 md:grid-cols-6 gap-y-4 gap-x-6">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                      Nama Pasien
                    </p>
                    <p className="font-bold text-gray-800">
                      {previewData.nama_pasien}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                      No. Lab / Reg
                    </p>
                    <p className="font-mono text-sm font-bold text-emerald-700">
                      {previewData.no_sampel_lab || previewData.no_reg}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                      Jenis Spesimen
                    </p>
                    <p className="text-sm font-semibold text-gray-700">
                      {previewData.jenis_spesimen || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                      Kondisi Sampel
                    </p>
                    <p className="text-sm font-semibold text-gray-700">
                      {previewData.kondisi_sampel || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                      Mulai Uji
                    </p>
                    <p className="text-sm font-semibold text-gray-700">
                      {previewData.waktu_mulai_periksa
                        ? new Date(
                            String(previewData.waktu_mulai_periksa).replace(
                              " ",
                              "T",
                            ),
                          ).toLocaleString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }) + " WIB"
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                      Durasi Analisis
                    </p>
                    <p className="text-sm font-semibold text-emerald-700 bg-emerald-100/50 w-fit px-2 py-0.5 rounded border border-emerald-200">
                      {calculateDuration(
                        previewData.waktu_mulai_periksa,
                        previewData.waktu_selesai_periksa,
                        previewData.updated_at,
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm">
                    <FileText size={16} className="text-emerald-600" /> Detail
                    Parameter Uji
                  </h4>
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-100 text-gray-600 font-bold text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="px-5 py-3 pl-6">Parameter</th>
                          <th className="px-5 py-3 text-center bg-gray-200/50 w-1/3">
                            Hasil
                          </th>
                          <th className="px-5 py-3">Satuan</th>
                          <th className="px-5 py-3">Nilai Rujukan</th>
                          <th className="px-5 py-3">Metode</th>
                        </tr>
                      </thead>

                      {groupedTests &&
                        Object.entries(groupedTests).map(
                          ([groupName, groupItems]) => (
                            <tbody
                              key={groupName}
                              className="divide-y divide-gray-100/70 border-b-4 border-gray-100"
                            >
                              <tr className="bg-gray-50/80">
                                <td
                                  colSpan="5"
                                  className="py-2.5 pl-6 border-l-4 border-emerald-500"
                                >
                                  <div className="flex items-center gap-2 font-bold text-emerald-800 uppercase tracking-wider text-[11px]">
                                    <Layers
                                      size={14}
                                      className="text-emerald-600"
                                    />
                                    {groupName}
                                  </div>
                                </td>
                              </tr>

                              {groupItems.map((test) => {
                                const gender = previewData.jenis_kelamin || "L";
                                const displayRef = getDisplayRefRange(
                                  test,
                                  gender,
                                );
                                const status = smartAnalyzeResult(
                                  test.nilai,
                                  test,
                                  gender,
                                );
                                const isAbnormal = status !== "normal";

                                return (
                                  <tr
                                    key={test.id}
                                    className={`hover:bg-gray-50 transition-colors ${
                                      isAbnormal ? "bg-red-50/30" : ""
                                    }`}
                                  >
                                    <td className="px-5 py-3 pl-8 font-semibold text-gray-700">
                                      {test.parameter_name}
                                    </td>

                                    <td
                                      className={`px-5 py-3 text-center transition-colors ${
                                        isAbnormal
                                          ? "bg-red-100/50"
                                          : "bg-emerald-50/30"
                                      }`}
                                    >
                                      {editingTestId === test.id ? (
                                        <div className="flex items-center gap-2 justify-center">
                                          <input
                                            type="text"
                                            value={editValue}
                                            onChange={(e) =>
                                              setEditValue(e.target.value)
                                            }
                                            className="w-full max-w-[120px] px-2 py-1 text-sm border border-emerald-400 rounded focus:ring-2 focus:ring-emerald-200 outline-none text-center bg-white text-gray-900 font-semibold"
                                            autoFocus
                                          />
                                          <button
                                            onClick={() =>
                                              handleSaveEdit(test.id)
                                            }
                                            disabled={isSavingEdit}
                                            className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                          >
                                            {isSavingEdit ? (
                                              <Loader2
                                                size={14}
                                                className="animate-spin"
                                              />
                                            ) : (
                                              <Save size={14} />
                                            )}
                                          </button>
                                          <button
                                            onClick={handleCancelEdit}
                                            disabled={isSavingEdit}
                                            className="p-1.5 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 disabled:opacity-50"
                                          >
                                            <XCircle size={14} />
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex items-center justify-between group/cell relative">
                                          <span
                                            className={`flex-1 flex items-center justify-center gap-1.5 text-base ${
                                              isAbnormal
                                                ? "text-red-600 font-extrabold"
                                                : "text-gray-900 font-bold"
                                            }`}
                                          >
                                            {test.nilai}
                                            {status === "high" && (
                                              <ArrowUp
                                                size={16}
                                                className="text-red-500 stroke-[3px]"
                                              />
                                            )}
                                            {status === "low" && (
                                              <ArrowDown
                                                size={16}
                                                className="text-red-500 stroke-[3px]"
                                              />
                                            )}
                                            {status === "abnormal" && (
                                              <AlertCircle
                                                size={16}
                                                className="text-red-500 stroke-[3px]"
                                              />
                                            )}
                                          </span>
                                          {canValidate && (
                                            <button
                                              onClick={() =>
                                                handleStartEdit(test)
                                              }
                                              className="p-1 text-gray-400 hover:text-emerald-600 transition-colors shrink-0 ml-2"
                                              title="Edit Nilai"
                                            >
                                              <Edit2 size={14} />
                                            </button>
                                          )}
                                        </div>
                                      )}
                                    </td>

                                    <td className="px-5 py-3 text-gray-500 text-xs font-mono">
                                      {test.satuan || "-"}
                                    </td>

                                    <td className="px-5 py-3 text-gray-600 text-xs font-medium">
                                      {displayRef}
                                    </td>

                                    <td className="px-5 py-3 text-gray-500 text-[10px] uppercase tracking-wider">
                                      {test.metode || "-"}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          ),
                        )}
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              /* RIWAYAT VALIDASI */
              <div className="flex-1 overflow-y-auto p-6 bg-gray-100 custom-scrollbar">
                <div className="w-full flex-1 flex flex-col items-center justify-start min-h-full pb-10">
                  <div className="bg-white p-6 shadow-md rounded-xl w-full max-w-[21cm]">
                    <LHUPrintTemplate data={previewData} />
                  </div>
                </div>
              </div>
            )}

            {/* FOOTER MODAL WITH ALERT DIALOG FOR APPROVE */}
            <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
              <div className="text-xs text-gray-500 font-medium flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
                {previewData.status === "selesai_uji" ? (
                  <>
                    <AlertCircle size={14} className="text-red-500" />
                    Hasil <span className="text-red-600 font-bold">
                      merah
                    </span>{" "}
                    menandakan nilai abnormal.
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    Dokumen LHU telah resmi diterbitkan.
                  </>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setPreviewData(null);
                    setEditingTestId(null);
                  }}
                  className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-bold text-sm hover:bg-white hover:shadow-sm transition-all"
                >
                  Tutup
                </button>

                {previewData.status === "selesai_uji" && canValidate && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        disabled={processingAcc || editingTestId !== null}
                        className="px-6 py-2.5 rounded-xl text-white font-bold text-sm transition-all flex items-center gap-2 disabled:opacity-70 bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-blue-200"
                      >
                        {processingAcc ? (
                          <>
                            <Loader2 className="animate-spin" size={16} />{" "}
                            Memproses...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={18} /> ACC Final & Terbitkan LHU
                          </>
                        )}
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl text-slate-800">
                          ACC Final & Terbitkan LHU?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                          Apakah Anda yakin data hasil uji untuk pasien{" "}
                          <strong className="text-slate-900">
                            {previewData.nama_pasien}
                          </strong>{" "}
                          sudah sesuai dan siap untuk diterbitkan secara resmi?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-bold border-slate-200">
                          Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleApprove}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold"
                        >
                          Ya, ACC & Terbitkan
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
