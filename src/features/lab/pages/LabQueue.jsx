import React, { useState, useEffect, useMemo } from "react";
import { toast } from "@/components/ui/toast";
import {
  FlaskConical,
  Clock,
  CheckCircle2,
  PlayCircle,
  Package,
  FileEdit,
  Search,
  RefreshCw,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Eye,
  Microscope,
  Building2,
  CheckSquare,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import ResultInputModal from "../components/ResultInputModal";
import VerifyPreviewModal from "../components/VerifyPreviewModal";
import {
  getLabQueueData,
  startTestProcess,
  getVerificationData,
  verifyRegistration,
} from "../service/labService";

// --- Shadcn UI Components ---
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export default function LabQueue({ onRefreshStats }) {
  const { user, hasRole, isReadOnly: isReadOnlyManager } = useAuth();

  const rawRoles = useMemo(() => {
    if (!user) return [];
    return Array.isArray(user.roles)
      ? user.roles
      : user.role
        ? [user.role]
        : [];
  }, [user]);

  const isAdmin = rawRoles.includes("admin");

  const isPureInput =
    rawRoles.includes("lab_input") &&
    !isAdmin &&
    !rawRoles.includes("lab_verifikator") &&
    !rawRoles.includes("lab");

  const isPureVerifikator =
    rawRoles.includes("lab_verifikator") &&
    !isAdmin &&
    !rawRoles.includes("lab_input") &&
    !rawRoles.includes("lab");

  const canSwitchMode =
    !isAdmin &&
    rawRoles.some((r) => ["lab"].includes(r)) &&
    !isPureInput &&
    !isPureVerifikator;

  const [labMode, setLabMode] = useState(
    () => localStorage.getItem("preferredLabMode") || "input",
  );

  const [activeTab, setActiveTab] = useState("waiting");

  useEffect(() => {
    if (isPureInput) {
      setLabMode("input");
      if (activeTab === "verify") setActiveTab("waiting");
    } else if (isPureVerifikator) {
      setLabMode("verifikator");
      setActiveTab("verify");
    }
  }, [isPureInput, isPureVerifikator, activeTab]);

  useEffect(() => {
    localStorage.setItem("preferredLabMode", labMode);
  }, [labMode]);

  const [selectedInstalasi, setSelectedInstalasi] = useState("ALL");
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSample, setSelectedSample] = useState(null);

  const [masterMap, setMasterMap] = useState({});
  const [instalasiList, setInstalasiList] = useState([]);

  const [itemsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const [previewData, setPreviewData] = useState(null);
  const [processingVerify, setProcessingVerify] = useState(false);

  useEffect(() => {
    const isRestrictedLab =
      hasRole("lab", "lab_input", "lab_verifikator") &&
      !hasRole("admin", "kepala_labkesmas");

    if (isRestrictedLab && user?.instalasi_id) {
      setSelectedInstalasi(user.instalasi_id);
    } else {
      setSelectedInstalasi("ALL");
    }
  }, [user, hasRole]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const data = await getLabQueueData();
      setQueue(data.queue || []);
      setMasterMap(data.masterMap || {});
      setInstalasiList(data.instalasiList || []);
    } catch (err) {
      showToast("error", "Gagal", "Gagal memuat data ruang laboratorium");
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedInstalasi]);

  const handleStartProcess = async (id, noSampel) => {
    if (isReadOnlyManager) return;
    if (
      !isAdmin &&
      (isPureVerifikator || (canSwitchMode && labMode !== "input"))
    ) {
      showToast(
        "info",
        "Akses Ditolak",
        "Fitur ini khusus untuk Petugas Input / Analis.",
      );
      return;
    }
    try {
      await startTestProcess(id);
      showToast("success", "Berhasil", `Sampel ${noSampel} mulai dianalisis`);
      fetchQueue();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      showToast("error", "Gagal", "Gagal update status");
    }
  };

  const handleOpenInput = (item) => {
    if (isReadOnlyManager) return;
    if (
      !isAdmin &&
      (isPureVerifikator || (canSwitchMode && labMode !== "input"))
    ) {
      showToast(
        "info",
        "Akses Ditolak",
        "Fitur ini khusus untuk Petugas Input / Analis.",
      );
      return;
    }
    setSelectedSample(item);
  };

  const handleOpenPreview = async (id) => {
    if (!isAdmin && isPureInput) {
      showToast(
        "info",
        "Akses Ditolak",
        "Role Anda tidak memiliki hak akses verifikasi.",
      );
      return;
    }
    if (!isAdmin && canSwitchMode && labMode !== "verifikator") {
      showToast(
        "info",
        "Akses Ditolak",
        "Pindahkan mode kerja ke 'Otoritas Verifikator' terlebih dahulu.",
      );
      return;
    }

    showToast("info", "Memuat", "Memuat data verifikasi...");
    try {
      const data = await getVerificationData(id);
      setPreviewData({ ...data.registration, tests: data.tests });
    } catch (error) {
      showToast("error", "Gagal", "Gagal memuat detail data");
    }
  };

  const handleVerify = async () => {
    if (
      !previewData ||
      isReadOnlyManager ||
      (!isAdmin && isPureIVerifikasinput)
    )
      return;
    setProcessingVerify(true);
    try {
      const res = await verifyRegistration(previewData.id);
      if (res.data?.success) {
        showToast("success", "Berhasil", "Hasil berhasil diverifikasi!");
        setPreviewData(null);
        fetchQueue();
        if (onRefreshStats) onRefreshStats();
      }
    } catch (error) {
      showToast(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal memverifikasi data",
      );
    } finally {
      setProcessingVerify(false);
    }
  };

  const getInstalasiForRegistration = (jenisPemeriksaanString) => {
    if (!jenisPemeriksaanString) return [];
    const examNames = jenisPemeriksaanString.split(",").map((str) =>
      str
        .replace(/\s*\(\d+\)$/, "")
        .trim()
        .toLowerCase(),
    );
    const instIds = new Set();
    examNames.forEach((name) => instIds.add(masterMap[name]?.id || "UMUM"));
    return Array.from(instIds);
  };

  const getCounts = (status) => {
    if (!Array.isArray(queue)) return 0;
    return queue.filter((item) => {
      if (item.status !== status) return false;
      if (selectedInstalasi === "ALL") return true;
      const itemInstalasiIds = getInstalasiForRegistration(
        item.jenis_pemeriksaan,
      );
      return (
        itemInstalasiIds.some(
          (id) => String(id) === String(selectedInstalasi),
        ) || String(selectedInstalasi) === String(item.instalasi_id)
      );
    }).length;
  };

  const renderSampleBadges = (jenisPemeriksaanString) => {
    if (!jenisPemeriksaanString) return null;
    const examNames = jenisPemeriksaanString.split(",").map((str) =>
      str
        .trim()
        .replace(/\s*\(\d+\)$/, "")
        .toLowerCase(),
    );
    const detectedInstalasi = new Set();

    examNames.forEach((name) => {
      const inst = masterMap[name];
      if (inst?.name) detectedInstalasi.add(inst.name.toUpperCase());
    });

    if (detectedInstalasi.size === 0) {
      return (
        <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded font-bold border border-slate-200 inline-flex items-center gap-1 mb-1">
          <FlaskConical size={10} /> UMUM
        </span>
      );
    }

    return (
      <div className="flex flex-wrap gap-1 mb-1">
        {Array.from(detectedInstalasi).map((inst) => (
          <span
            key={inst}
            className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded font-bold border border-slate-200 inline-flex items-center gap-1"
          >
            <FlaskConical size={10} /> {inst}
          </span>
        ))}
      </div>
    );
  };

  const processedData = useMemo(() => {
    if (!Array.isArray(queue)) return [];
    let filtered = queue.filter((item) => {
      let matchesTab =
        (activeTab === "waiting" && item.status === "diterima_lab") ||
        (activeTab === "process" && item.status === "proses_lab") ||
        (activeTab === "verify" && item.status === "menunggu_verifikasi");

      let matchesInstalasi =
        selectedInstalasi === "ALL" ||
        getInstalasiForRegistration(item.jenis_pemeriksaan).some(
          (id) => String(id) === String(selectedInstalasi),
        ) ||
        String(selectedInstalasi) === String(item.instalasi_id);

      const query = searchQuery.toLowerCase();
      const matchesSearch =
        (item.no_sampel_lab || "").toLowerCase().includes(query) ||
        (item.no_reg || "").toLowerCase().includes(query) ||
        (item.nama_pasien || "").toLowerCase().includes(query);

      return matchesTab && matchesInstalasi && matchesSearch;
    });

    filtered.sort((a, b) => {
      const timeA = new Date(a?.created_at || a?.tgl_daftar).getTime() || 0;
      const timeB = new Date(b?.created_at || b?.tgl_daftar).getTime() || 0;
      if (sortBy === "newest") return timeB - timeA;
      if (sortBy === "oldest") return timeA - timeB;
      if (sortBy === "sample_asc")
        return (a.no_sampel_lab || "").localeCompare(b.no_sampel_lab || "");
      if (sortBy === "urgent")
        return (b.catatan_tambahan ? 1 : 0) - (a.catatan_tambahan ? 1 : 0);
      return 0;
    });

    return filtered;
  }, [queue, activeTab, searchQuery, sortBy, selectedInstalasi, masterMap]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedData.slice(startIndex, startIndex + itemsPerPage);
  }, [processedData, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage);

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-fade-in">
      {/* SWITCH MODE BAR */}
      {canSwitchMode && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 px-1">
              <div
                className={`p-2 rounded-lg ${
                  labMode === "verifikator"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-[#07b8a3]/10 text-[#07b8a3]"
                }`}
              >
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Mode Kerja Saat Ini
                </p>
                <p
                  className={`text-xs font-bold ${
                    labMode === "verifikator"
                      ? "text-emerald-700"
                      : "text-[#058172]"
                  }`}
                >
                  {labMode === "verifikator"
                    ? "Otoritas Verifikator"
                    : "Analis / Input Hasil"}
                </p>
              </div>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setLabMode("input")}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  labMode === "input"
                    ? "bg-white text-[#058172] shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <FlaskConical size={14} /> Input Lab
              </button>
              <button
                type="button"
                onClick={() => setLabMode("verifikator")}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  labMode === "verifikator"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <CheckSquare size={14} /> Verifikator
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* HEADER & TOOLBAR */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#07b8a3]/10 rounded-xl text-[#07b8a3]">
              <Microscope size={22} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                Laboratorium {isPureInput && "(Input Hasil)"}{" "}
                {isPureVerifikator && "(Verifikator)"}{" "}
                {isAdmin && "(Administrator)"}
              </h2>
              <p className="text-slate-500 text-xs font-medium">
                Manajemen uji sampel, input hasil, dan verifikasi lab.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
            <div className="relative w-full sm:w-40">
              <ArrowUpDown
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <select
                className="h-9 w-full pl-8 pr-7 bg-slate-50 border border-slate-200 rounded-md focus:ring-2 focus:ring-[#07b8a3] outline-none text-xs font-semibold text-slate-700 appearance-none cursor-pointer hover:bg-white transition-colors"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="sample_asc">No. Sampel (A-Z)</option>
                <option value="urgent">Prioritas Catatan</option>
              </select>
              <ChevronDown
                size={13}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>

            <div className="relative flex-1 sm:w-64 w-full">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={14}
              />
              <Input
                type="text"
                placeholder="Cari No. Sampel / Reg..."
                className="h-9 pl-8 text-xs bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={fetchQueue}
              className="h-9 w-9 shrink-0 border-slate-200 text-slate-600"
              title="Refresh Data"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* INSTALASI FILTER BAR */}
      {(!hasRole("lab", "lab_input", "lab_verifikator") ||
        hasRole("admin", "kepala_labkesmas")) &&
        instalasiList &&
        instalasiList.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            <Button
              type="button"
              size="sm"
              variant={selectedInstalasi === "ALL" ? "default" : "outline"}
              onClick={() => setSelectedInstalasi("ALL")}
              className={`h-8 text-[11px] font-bold whitespace-nowrap ${
                selectedInstalasi === "ALL"
                  ? "bg-[#07b8a3] hover:bg-[#058172] text-white border-[#07b8a3]"
                  : "border-slate-200 text-slate-600 bg-white hover:bg-slate-50"
              }`}
            >
              <Building2 size={13} className="mr-1.5" /> SEMUA INSTALASI
            </Button>
            {instalasiList.map((inst) => (
              <Button
                key={inst.id}
                type="button"
                size="sm"
                variant={selectedInstalasi === inst.id ? "default" : "outline"}
                onClick={() => setSelectedInstalasi(inst.id)}
                className={`h-8 text-[11px] font-bold whitespace-nowrap ${
                  selectedInstalasi === inst.id
                    ? "bg-[#07b8a3] hover:bg-[#058172] text-white border-[#07b8a3]"
                    : "border-slate-200 text-slate-600 bg-white hover:bg-slate-50"
                }`}
              >
                {inst.nama_instalasi.toUpperCase()}
              </Button>
            ))}
          </div>
        )}

      {/* TABS FILTER */}
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-fit flex-wrap gap-1">
        {(!isPureVerifikator || isAdmin) && (
          <>
            <button
              type="button"
              onClick={() => setActiveTab("waiting")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === "waiting"
                  ? "bg-white text-[#058172] shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Package size={14} /> Antrian Uji
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  activeTab === "waiting"
                    ? "bg-[#07b8a3]/10 text-[#058172]"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {getCounts("diterima_lab")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("process")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === "process"
                  ? "bg-white text-amber-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <FlaskConical size={14} /> Sedang Diuji
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  activeTab === "process"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {getCounts("proses_lab")}
              </span>
            </button>
          </>
        )}

        {(!isPureInput || isAdmin) && (
          <button
            type="button"
            onClick={() => setActiveTab("verify")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === "verify"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <CheckSquare size={14} /> Menunggu Verifikasi
            <span
              className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                activeTab === "verify"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {getCounts("menunggu_verifikasi")}
            </span>
          </button>
        )}
      </div>

      {/* MAIN TABLE */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[280px]">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  ID Sampel (Lab)
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Waktu Daftar
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Parameter Pemeriksaan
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
                      Menyinkronkan data lab...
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
                      Tidak ada data
                    </h3>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 align-top">
                      <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                        {item.no_sampel_lab}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <Clock size={13} className="text-[#07b8a3]" />
                        {new Date(
                          String(item.created_at).replace(" ", "T"),
                        ).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-sm align-top">
                      {renderSampleBadges(item.jenis_pemeriksaan)}
                      <p className="truncate font-medium text-slate-700 text-[11px] mt-0.5">
                        {item.jenis_pemeriksaan}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-center align-top">
                      {activeTab === "waiting" ? (
                        !isReadOnlyManager ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                type="button"
                                size="sm"
                                className="h-8 px-3 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white"
                              >
                                <PlayCircle size={13} className="mr-1.5" />{" "}
                                Mulai Analisis
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-base font-extrabold text-slate-800">
                                  Mulai Pengujian Sampel?
                                </AlertDialogTitle>
                                <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed">
                                  Apakah Anda yakin ingin memulai analisis
                                  laboratorium untuk sampel{" "}
                                  <strong className="text-amber-600">
                                    {item.no_sampel_lab}
                                  </strong>
                                  ?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="h-9 text-xs font-bold border-slate-200">
                                  Batal
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() =>
                                    handleStartProcess(
                                      item.id,
                                      item.no_sampel_lab,
                                    )
                                  }
                                  className="h-9 text-xs bg-amber-500 hover:bg-amber-600 text-white font-bold"
                                >
                                  Ya, Mulai
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Menunggu Analisis
                          </span>
                        )
                      ) : activeTab === "process" ? (
                        !isReadOnlyManager ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleOpenInput(item)}
                            className="h-8 px-3 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
                          >
                            <FileEdit size={13} className="mr-1.5" /> Input
                            Hasil
                          </Button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Sedang Diuji
                          </span>
                        )
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleOpenPreview(item.id)}
                          className="h-8 px-3 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
                        >
                          {isReadOnlyManager ? (
                            <Eye size={13} className="mr-1.5" />
                          ) : (
                            <CheckSquare size={13} className="mr-1.5" />
                          )}
                          {isReadOnlyManager ? "Lihat Detail" : "Verifikasi"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION FOOTER */}
        {!loading && processedData.length > 0 && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between items-center gap-4 text-[11px] font-bold text-slate-500">
            <span className="whitespace-nowrap">
              Total: {processedData.length} Sampel
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-7 w-7 border-slate-200"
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
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="h-7 w-7 border-slate-200"
              >
                <ChevronRight size={13} />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* MODAL INPUT HASIL */}
      {selectedSample && !isReadOnlyManager && (
        <ResultInputModal
          registrationId={selectedSample.id}
          noSampel={selectedSample.no_sampel_lab}
          initialSpesimen={selectedSample.jenis_spesimen}
          initialKondisiSampel={selectedSample.kondisi_sampel}
          onClose={(shouldRefresh) => {
            setSelectedSample(null);
            if (shouldRefresh) fetchQueue();
          }}
        />
      )}

      {/* MODAL PREVIEW VERIFIKASI */}
      {previewData && (
        <VerifyPreviewModal
          previewData={previewData}
          setPreviewData={setPreviewData}
          onClose={() => setPreviewData(null)}
          onVerify={handleVerify}
          processingVerify={processingVerify}
          isReadOnly={isReadOnlyManager}
        />
      )}
    </div>
  );
}
