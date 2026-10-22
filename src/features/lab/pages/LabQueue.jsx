// src/features/lab/pages/LabQueuePage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import {
  FlaskConical,
  Clock,
  CheckCircle2,
  PlayCircle,
  Package,
  FileEdit,
  AlertCircle,
  Search,
  RefreshCw,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Eye,
  Droplets,
  Bug,
  Beef,
  Microscope,
  Building2,
  CheckSquare,
  ShieldCheck,
  Lock,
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

export default function LabQueue({ onRefreshStats }) {
  const { user } = useAuth();

  const [labMode, setLabMode] = useState(
    () => localStorage.getItem("preferredLabMode") || "input",
  );

  // Default selalu ke "waiting" (Antrian Uji) saat pertama kali masuk halaman
  const [activeTab, setActiveTab] = useState("waiting");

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
    if (user?.role === "lab" && user?.instalasi_id)
      setSelectedInstalasi(user.instalasi_id);
    else setSelectedInstalasi("ALL");
  }, [user]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const data = await getLabQueueData();
      setQueue(data.queue || []);
      setMasterMap(data.masterMap || {});
      setInstalasiList(data.instalasiList || []);
    } catch (err) {
      toast.error("Gagal memuat data ruang laboratorium");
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
    if (user?.role === "lab" && labMode !== "input") {
      toast.warn("Akses Ditolak: Silakan beralih ke Mode Input / Analis.", {
        icon: <Lock className="text-amber-500" />,
      });
      return;
    }
    try {
      await startTestProcess(id);
      toast.success(`Sampel ${noSampel} mulai dianalisis`);
      fetchQueue();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error("Gagal update status");
    }
  };

  const handleOpenInput = (item) => {
    if (user?.role === "lab" && labMode !== "input") {
      toast.warn("Akses Ditolak: Silakan beralih ke Mode Input / Analis.", {
        icon: <Lock className="text-amber-500" />,
      });
      return;
    }
    setSelectedSample(item);
  };

  const handleOpenPreview = async (id) => {
    if (user?.role === "lab" && labMode !== "verifikator") {
      toast.warn("Akses Ditolak: Silakan beralih ke Mode Verifikator.", {
        icon: <Lock className="text-amber-500" />,
      });
      return;
    }
    const toastId = toast.loading("Memuat data verifikasi...");
    try {
      const data = await getVerificationData(id);
      setPreviewData({ ...data.registration, tests: data.tests });
      toast.dismiss(toastId);
    } catch (error) {
      toast.update(toastId, {
        render: "Gagal memuat detail data",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handleVerify = async () => {
    if (!previewData) return;
    setProcessingVerify(true);
    try {
      const res = await verifyRegistration(previewData.id);
      if (res.data?.success) {
        toast.success("Hasil berhasil diverifikasi!");
        setPreviewData(null);
        fetchQueue();
        if (onRefreshStats) onRefreshStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal memverifikasi data");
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

  // Perhitungan jumlah badge antrian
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
        <span className="bg-gray-100 text-gray-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-gray-200 flex items-center gap-1 w-fit mb-1">
          <FlaskConical size={10} /> UMUM
        </span>
      );
    }

    return (
      <div className="flex flex-wrap gap-1 mb-1">
        {Array.from(detectedInstalasi).map((inst) => {
          if (
            [
              "HEMATOLOGI",
              "KIMIA KLINIK",
              "IMUNOLOGI",
              "SEROLOGI",
              "KLINIK",
            ].some((c) => inst.includes(c))
          )
            return (
              <span
                key={inst}
                className="bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-red-200 flex items-center gap-1"
              >
                <Droplets size={10} /> {inst}
              </span>
            );
          if (inst.includes("URIN"))
            return (
              <span
                key={inst}
                className="bg-yellow-100 text-yellow-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-yellow-200 flex items-center gap-1"
              >
                <FlaskConical size={10} /> {inst}
              </span>
            );
          if (
            ["VEKTOR", "PARASITOLOGI", "ENTOMOLOGI"].some((c) =>
              inst.includes(c),
            )
          )
            return (
              <span
                key={inst}
                className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-orange-200 flex items-center gap-1"
              >
                <Bug size={10} /> {inst}
              </span>
            );
          if (
            ["LINGKUNGAN", "AIR", "FISIKA", "LIMBAH"].some((c) =>
              inst.includes(c),
            )
          )
            return (
              <span
                key={inst}
                className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-blue-200 flex items-center gap-1"
              >
                <Droplets size={10} /> {inst}
              </span>
            );
          if (
            ["MAKANAN", "MINUMAN", "TOKSIKOLOGI", "KIMIA MAKANAN"].some((c) =>
              inst.includes(c),
            )
          )
            return (
              <span
                key={inst}
                className="bg-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-emerald-200 flex items-center gap-1"
              >
                <Beef size={10} /> {inst}
              </span>
            );
          if (
            ["BIOMOLEKULER", "PCR", "MIKROBIOLOGI", "BAKTERIOLOGI"].some((c) =>
              inst.includes(c),
            )
          )
            return (
              <span
                key={inst}
                className="bg-purple-100 text-purple-700 text-[10px] px-2 py-0.5 rounded-md font-bold border border-purple-200 flex items-center gap-1"
              >
                <Microscope size={10} /> {inst}
              </span>
            );
          return (
            <span
              key={inst}
              className="bg-gray-100 text-gray-600 text-[10px] px-2 py-0.5 rounded-md font-bold border border-gray-200 flex items-center gap-1"
            >
              <FlaskConical size={10} /> {inst}
            </span>
          );
        })}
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
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in p-2 md:p-0">
      {user?.role === "lab" && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 flex flex-col md:flex-row items-center justify-between gap-4 mb-2">
          <div className="flex items-center gap-3 px-4">
            <ShieldCheck
              size={24}
              className={
                labMode === "verifikator" ? "text-emerald-500" : "text-cyan-500"
              }
            />
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Mode Kerja Saat Ini
              </p>
              <p
                className={`font-bold ${
                  labMode === "verifikator"
                    ? "text-emerald-700"
                    : "text-cyan-700"
                }`}
              >
                {labMode === "verifikator"
                  ? "Otoritas Verifikator"
                  : "Analis / Input Hasil"}
              </p>
            </div>
          </div>
          <div className="flex bg-gray-100 p-1.5 rounded-xl w-full md:w-auto">
            <button
              onClick={() => setLabMode("input")}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                labMode === "input"
                  ? "bg-white text-cyan-700 shadow-md ring-1 ring-cyan-100"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <FlaskConical size={16} /> Input Lab
            </button>
            <button
              onClick={() => setLabMode("verifikator")}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                labMode === "verifikator"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <CheckSquare size={16} /> Verifikator
            </button>
          </div>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-50 rounded-xl text-cyan-600">
            <Microscope size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 tracking-tight">
              Ruang Laboratorium
            </h2>
            <p className="text-gray-500 text-sm font-medium">
              Manajemen uji sampel, input hasil, dan verifikasi lab.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-40">
            <ArrowUpDown
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <select
              className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm font-semibold text-gray-600 appearance-none cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="sample_asc">No. Sampel (A-Z)</option>
              <option value="urgent">Prioritas Catatan</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          <div className="relative flex-1 md:w-64 w-full">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Cari No. Sampel / Reg..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={fetchQueue}
            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all shadow-sm hidden md:block"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* INSTALASI FILTER BAR */}
      {user?.role !== "lab" && instalasiList && instalasiList.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar -mt-2">
          <button
            onClick={() => setSelectedInstalasi("ALL")}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold transition-all border flex items-center gap-2 ${
              selectedInstalasi === "ALL"
                ? "bg-cyan-600 border-cyan-600 text-white shadow-md"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Building2 size={16} /> SEMUA INSTALASI
          </button>
          {instalasiList.map((inst) => (
            <button
              key={inst.id}
              onClick={() => setSelectedInstalasi(inst.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                selectedInstalasi === inst.id
                  ? "bg-cyan-600 border-cyan-600 text-white shadow-md"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {inst.nama_instalasi.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* TABS DENGAN BADGE ANGKA */}
      <div className="flex bg-gray-100 p-1 rounded-xl w-fit flex-wrap">
        <button
          onClick={() => setActiveTab("waiting")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
            activeTab === "waiting"
              ? "bg-white text-cyan-700 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Package size={16} /> Antrian Uji
          <span
            className={`ml-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
              activeTab === "waiting"
                ? "bg-cyan-100 text-cyan-700"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {getCounts("diterima_lab")}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("process")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
            activeTab === "process"
              ? "bg-white text-yellow-700 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <FlaskConical size={16} /> Sedang Diuji
          <span
            className={`ml-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
              activeTab === "process"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {getCounts("proses_lab")}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("verify")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
            activeTab === "verify"
              ? "bg-white text-emerald-700 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <CheckSquare size={16} /> Menunggu Verifikasi
          <span
            className={`ml-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
              activeTab === "verify"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {getCounts("menunggu_verifikasi")}
          </span>
        </button>
      </div>

      {/* MAIN TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase">
                  ID Sampel (Lab)
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase">
                  Waktu Daftar
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase">
                  Parameter Pemeriksaan
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-20 text-center">
                    <Loader2
                      className="animate-spin text-cyan-500 mx-auto mb-2"
                      size={32}
                    />
                    <p className="text-gray-400 text-sm font-medium">
                      Menyinkronkan data lab...
                    </p>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-24 text-center">
                    <CheckCircle2
                      size={40}
                      className="text-gray-200 mx-auto mb-4"
                    />
                    <h3 className="text-gray-800 font-bold">Tidak ada data</h3>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 align-top">
                      <span className="font-mono font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded border border-gray-200">
                        {item.no_sampel_lab}
                      </span>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex items-center gap-1 font-bold text-gray-700">
                        <Clock size={14} className="text-cyan-600" />
                        {new Date(
                          String(item.created_at).replace(" ", "T"),
                        ).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs align-top">
                      {renderSampleBadges(item.jenis_pemeriksaan)}
                      <p className="truncate font-medium text-gray-700 text-xs mt-0.5">
                        {item.jenis_pemeriksaan}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center align-top">
                      {activeTab === "waiting" ? (
                        <button
                          onClick={() =>
                            handleStartProcess(item.id, item.no_sampel_lab)
                          }
                          className="bg-orange-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-orange-600 transition-all flex items-center gap-2 mx-auto"
                        >
                          <PlayCircle size={16} /> Mulai Analisis
                        </button>
                      ) : activeTab === "process" ? (
                        <button
                          onClick={() => handleOpenInput(item)}
                          className="bg-cyan-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-cyan-700 transition-all flex items-center gap-2 mx-auto"
                        >
                          <FileEdit size={16} /> Input Hasil
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenPreview(item.id)}
                          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all flex items-center gap-2 mx-auto"
                        >
                          <CheckSquare size={16} /> Verifikasi
                        </button>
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
          <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex justify-between items-center gap-4 text-xs font-bold text-gray-500">
            <span className="whitespace-nowrap">
              Total: {processedData.length} Sampel
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-50"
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
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-50"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL INPUT HASIL */}
      {selectedSample && (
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
        />
      )}
    </div>
  );
}
