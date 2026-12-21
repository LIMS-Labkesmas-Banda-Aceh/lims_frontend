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
  Eye,
  RefreshCw,
  User,
  Clock,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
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
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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

const showToast = (type, title, description) => {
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

export default function ValidationQueue({ onRefreshStats }) {
  const { hasRole, isReadOnly: isReadOnlyManager } = useAuth();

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

  const [itemsPerPage, setItemsPerPage] = useState("25");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const formatted = String(dateStr).trim().replace(" ", "T");
    const d = new Date(formatted);
    return isNaN(d.getTime()) ? null : d;
  };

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
    const limit = Number(itemsPerPage);
    const startIndex = (currentPage - 1) * limit;
    return processedData.slice(startIndex, startIndex + limit);
  }, [processedData, currentPage, itemsPerPage]);

  const totalPages =
    Math.ceil(processedData.length / Number(itemsPerPage)) || 1;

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
    <div className="max-w-7xl mx-auto space-y-4 animate-fade-in">
      {/* HEADER & TOOLBAR */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#07b8a3]/10 rounded-xl text-[#07b8a3]">
              <FileCheck size={22} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                Validasi Final Hasil
              </h2>
              <p className="text-slate-500 text-xs font-medium">
                Tinjau, perbaiki (jika perlu), dan ACC Final hasil uji
                laboratorium.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
            <div className="relative w-full sm:w-40">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-9 w-full pl-8 text-xs font-semibold border-slate-200 bg-slate-50 hover:bg-white focus:ring-[#07b8a3]">
                  <ArrowUpDown
                    size={13}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <SelectValue placeholder="Urutkan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Terbaru</SelectItem>
                  <SelectItem value="oldest">Terlama</SelectItem>
                  <SelectItem value="name_asc">Nama (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="relative flex-1 sm:w-64 w-full">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                type="text"
                placeholder="Cari Nama / No. Reg..."
                className="h-9 pl-8 text-xs bg-slate-50 hover:bg-white border-slate-200 focus-visible:ring-[#07b8a3]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={fetchData}
              className="h-9 w-9 shrink-0 border-slate-200 text-slate-600"
              title="Refresh Data"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* TABS FILTER */}
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-fit flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("pending")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            activeTab === "pending"
              ? "bg-white text-[#058172] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <Clock size={14} /> Menunggu Validasi
          <span
            className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
              activeTab === "pending"
                ? "bg-[#07b8a3]/10 text-[#058172]"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {pendingCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("completed")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            activeTab === "completed"
              ? "bg-white text-[#058172] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <CheckCheck size={14} /> Riwayat Validasi
          <span
            className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
              activeTab === "completed"
                ? "bg-[#07b8a3]/10 text-[#058172]"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {completedCount}
          </span>
        </button>
      </div>

      {/* TABEL DATA */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Informasi Pasien
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Detail Lab & Waktu
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider text-center w-44">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center">
                    <Loader2
                      className="animate-spin text-[#07b8a3] mx-auto mb-2"
                      size={26}
                    />
                    <p className="text-slate-400 text-xs font-medium">
                      Memuat data validasi...
                    </p>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center">
                    <CheckCircle2
                      size={32}
                      className="text-slate-200 mx-auto mb-2"
                    />
                    <h3 className="text-slate-700 font-bold text-xs">
                      {activeTab === "pending"
                        ? "Semua data tervalidasi"
                        : "Belum ada riwayat validasi"}
                    </h3>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      {searchTerm
                        ? "Tidak ada hasil pencarian."
                        : "Tidak ada data pada kategori ini."}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200 shrink-0">
                          <User size={16} />
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-slate-800 text-xs">
                            {item.nama_pasien}
                          </div>
                          <span className="inline-flex h-5 items-center font-mono text-[10.5px] bg-slate-100 text-slate-700 px-1.5 rounded font-bold border border-slate-200">
                            {item.no_reg}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-700 text-xs font-semibold">
                          <Microscope size={13} className="text-[#07b8a3]" />
                          ID Lab:
                          <span className="font-mono font-bold">
                            {item.no_sampel_lab || "-"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                          <Calendar size={12} />
                          {new Date(item.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {item.status === "selesai_uji" ? (
                        <Badge
                          variant="outline"
                          className="h-6 w-[145px] justify-center gap-1 rounded text-[10px] uppercase font-bold tracking-wide bg-blue-50 text-blue-700 border-blue-200 whitespace-nowrap"
                        >
                          <Clock size={11} className="shrink-0" /> Menunggu
                          Validasi
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="h-6 w-[145px] justify-center gap-1 rounded text-[10px] uppercase font-bold tracking-wide bg-teal-50 text-[#058172] border-teal-200 whitespace-nowrap"
                        >
                          <CheckCircle2 size={11} className="shrink-0" />{" "}
                          Tervalidasi
                        </Badge>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top text-center">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleOpenPreview(item.id)}
                        className={`h-8 w-36 justify-center text-xs font-bold gap-1.5 mx-auto ${
                          item.status === "selesai_uji"
                            ? "bg-[#07b8a3] hover:bg-[#058172] text-white"
                            : "bg-slate-600 hover:bg-slate-700 text-white"
                        }`}
                      >
                        <Eye size={13} />
                        {item.status === "selesai_uji"
                          ? "Review & ACC"
                          : "Pratinjau LHU"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION FOOTER */}
        {!loading && processedData.length > 0 && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] font-bold text-slate-500">
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
              <span className="whitespace-nowrap">
                Total: {processedData.length} Data
              </span>
              <div className="flex items-center gap-2 pl-3 border-l border-slate-300">
                <span className="hidden sm:inline">Tampilkan:</span>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={(val) => setItemsPerPage(val)}
                >
                  <SelectTrigger className="h-7 w-16 bg-white focus:ring-[#07b8a3] font-semibold text-[11px] border-slate-200">
                    <SelectValue placeholder="25" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-7 w-7 border-slate-200 text-slate-600"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={13} />
              </Button>
              <span className="px-1.5">
                Halaman {currentPage} dari {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-7 w-7 border-slate-200 text-slate-600"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={13} />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* DIALOG MODAL DUA MODE */}
      <Dialog
        open={Boolean(previewData)}
        onOpenChange={(open) => {
          if (!open && !processingAcc) {
            setPreviewData(null);
            setEditingTestId(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-5xl p-0 overflow-hidden bg-slate-50 border border-slate-200 shadow-xl rounded-2xl max-h-[90vh] flex flex-col gap-0">
          {previewData && (
            <>
              {/* HEADER */}
              <DialogHeader className="px-5 py-4 border-b border-slate-200 bg-white sticky top-0 z-10">
                <DialogTitle className="text-base font-extrabold text-slate-800 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-[#07b8a3]/10 text-[#07b8a3]">
                    <FileCheck size={17} />
                  </div>
                  <div>
                    <span>
                      {previewData.status === "selesai_uji"
                        ? "Validasi Hasil Uji Laboratorium"
                        : "Pratinjau Dokumen LHU (Riwayat Validasi)"}
                    </span>
                    <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                      {previewData.status === "selesai_uji"
                        ? "Periksa kesesuaian data sebelum diterbitkan."
                        : "Melihat dokumen LHU resmi yang telah divalidasi."}
                    </p>
                  </div>
                </DialogTitle>
              </DialogHeader>

              {/* BODY */}
              {previewData.status === "selesai_uji" ? (
                <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                  {/* INFO RINGKAS PASIEN */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 md:grid-cols-6 gap-4">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                        Nama Pasien
                      </p>
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {previewData.nama_pasien}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                        No. Lab / Reg
                      </p>
                      <p className="font-mono text-xs font-bold text-[#058172]">
                        {previewData.no_sampel_lab || previewData.no_reg}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                        Jenis Spesimen
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        {previewData.jenis_spesimen || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                        Kondisi Sampel
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        {previewData.kondisi_sampel || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                        Mulai Uji
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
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
                      <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                        Durasi Analisis
                      </p>
                      <p className="text-xs font-bold text-[#058172] bg-teal-50 w-fit px-2 py-0.5 rounded border border-teal-200">
                        {calculateDuration(
                          previewData.waktu_mulai_periksa,
                          previewData.waktu_selesai_periksa,
                          previewData.updated_at,
                        )}
                      </p>
                    </div>
                  </div>

                  {/* TABEL PARAMETER */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-700 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                      <FileText size={14} className="text-[#07b8a3]" /> Detail
                      Parameter Uji
                    </h4>
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-100 text-slate-600 font-bold text-[10.5px] uppercase tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-2.5 pl-5">Parameter</th>
                            <th className="px-4 py-2.5 text-center bg-slate-200/60 w-52">
                              Hasil
                            </th>
                            <th className="px-4 py-2.5 w-24">Satuan</th>
                            <th className="px-4 py-2.5">Nilai Rujukan</th>
                            <th className="px-4 py-2.5">Metode</th>
                          </tr>
                        </thead>

                        {groupedTests &&
                          Object.entries(groupedTests).map(
                            ([groupName, groupItems]) => (
                              <tbody
                                key={groupName}
                                className="divide-y divide-slate-100 border-b border-slate-200 last:border-b-0"
                              >
                                <tr className="bg-slate-50">
                                  <td
                                    colSpan={5}
                                    className="py-2 pl-5 border-l-4 border-[#07b8a3]"
                                  >
                                    <div className="flex items-center gap-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10.5px]">
                                      <Layers
                                        size={13}
                                        className="text-[#07b8a3]"
                                      />
                                      {groupName}
                                    </div>
                                  </td>
                                </tr>

                                {groupItems.map((test) => {
                                  const gender =
                                    previewData.jenis_kelamin || "L";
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
                                      className={`hover:bg-slate-50 transition-colors ${
                                        isAbnormal ? "bg-red-50/30" : ""
                                      }`}
                                    >
                                      <td className="px-4 py-2.5 pl-7 font-semibold text-slate-800">
                                        {test.parameter_name}
                                      </td>

                                      <td
                                        className={`px-4 py-2.5 text-center ${
                                          isAbnormal
                                            ? "bg-red-50/80"
                                            : "bg-slate-50/60"
                                        }`}
                                      >
                                        {editingTestId === test.id ? (
                                          <div className="flex items-center gap-1.5 justify-center">
                                            <Input
                                              type="text"
                                              value={editValue}
                                              onChange={(e) =>
                                                setEditValue(e.target.value)
                                              }
                                              className="h-7 w-28 text-xs text-center bg-white font-semibold focus-visible:ring-[#07b8a3]"
                                              autoFocus
                                            />
                                            <Button
                                              type="button"
                                              size="icon"
                                              onClick={() =>
                                                handleSaveEdit(test.id)
                                              }
                                              disabled={isSavingEdit}
                                              className="h-7 w-7 bg-[#07b8a3] hover:bg-[#058172] text-white"
                                            >
                                              {isSavingEdit ? (
                                                <Loader2
                                                  size={12}
                                                  className="animate-spin"
                                                />
                                              ) : (
                                                <Save size={12} />
                                              )}
                                            </Button>
                                            <Button
                                              type="button"
                                              variant="outline"
                                              size="icon"
                                              onClick={handleCancelEdit}
                                              disabled={isSavingEdit}
                                              className="h-7 w-7 text-slate-500"
                                            >
                                              <XCircle size={12} />
                                            </Button>
                                          </div>
                                        ) : (
                                          <div className="flex items-center justify-between gap-2">
                                            <span
                                              className={`flex-1 flex items-center justify-center gap-1 text-xs ${
                                                isAbnormal
                                                  ? "text-red-600 font-extrabold"
                                                  : "text-slate-900 font-bold"
                                              }`}
                                            >
                                              {test.nilai}
                                              {status === "high" && (
                                                <ArrowUp
                                                  size={14}
                                                  className="text-red-500"
                                                />
                                              )}
                                              {status === "low" && (
                                                <ArrowDown
                                                  size={14}
                                                  className="text-red-500"
                                                />
                                              )}
                                              {status === "abnormal" && (
                                                <AlertCircle
                                                  size={14}
                                                  className="text-red-500"
                                                />
                                              )}
                                            </span>
                                            {canValidate && (
                                              <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                  handleStartEdit(test)
                                                }
                                                className="h-7 w-7 text-slate-400 hover:text-[#07b8a3] hover:bg-teal-50 shrink-0"
                                                title="Edit Nilai"
                                              >
                                                <Edit2 size={13} />
                                              </Button>
                                            )}
                                          </div>
                                        )}
                                      </td>

                                      <td className="px-4 py-2.5 text-slate-500 text-[11px] font-mono">
                                        {test.satuan || "-"}
                                      </td>

                                      <td className="px-4 py-2.5 text-slate-600 text-[11px] font-medium">
                                        {displayRef}
                                      </td>

                                      <td className="px-4 py-2.5 text-slate-500 text-[10px] uppercase tracking-wider">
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
                <div className="flex-1 overflow-y-auto p-6 bg-slate-100 custom-scrollbar">
                  <div className="w-full flex flex-col items-center justify-start pb-6">
                    <div className="bg-white p-6 shadow-sm border border-slate-200 rounded-xl w-full max-w-[21cm]">
                      <LHUPrintTemplate data={previewData} />
                    </div>
                  </div>
                </div>
              )}

              {/* FOOTER */}
              {/* FOOTER */}
              <DialogFooter className="m-0 px-6 py-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 shrink-0">
                <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                  {previewData.status === "selesai_uji" ? (
                    <>
                      <AlertCircle
                        size={13}
                        className="text-red-500 shrink-0"
                      />
                      Hasil{" "}
                      <span className="text-red-600 font-bold">merah</span>{" "}
                      menandakan nilai abnormal.
                    </>
                  ) : (
                    <>
                      <CheckCircle2
                        size={13}
                        className="text-[#07b8a3] shrink-0"
                      />
                      Dokumen LHU telah resmi diterbitkan.
                    </>
                  )}
                </div>

                <div className="flex gap-2.5 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPreviewData(null);
                      setEditingTestId(null);
                    }}
                    disabled={processingAcc}
                    className="h-9 px-4 text-xs font-bold text-slate-600"
                  >
                    Tutup
                  </Button>

                  {previewData.status === "selesai_uji" && canValidate && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          disabled={processingAcc || editingTestId !== null}
                          className="h-9 px-5 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
                        >
                          {processingAcc ? (
                            <>
                              <Loader2
                                className="animate-spin mr-1.5"
                                size={14}
                              />{" "}
                              Memproses...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={14} className="mr-1.5" /> ACC
                              Final & Terbitkan LHU
                            </>
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-base font-extrabold text-slate-800">
                            ACC Final & Terbitkan LHU?
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed">
                            Apakah Anda yakin data hasil uji untuk pasien{" "}
                            <strong className="text-[#058172]">
                              {previewData.nama_pasien}
                            </strong>{" "}
                            sudah sesuai dan siap untuk diterbitkan secara
                            resmi?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="h-9 text-xs font-bold border-slate-200">
                            Batal
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleApprove}
                            className="h-9 text-xs bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
                          >
                            Ya, ACC & Terbitkan
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
