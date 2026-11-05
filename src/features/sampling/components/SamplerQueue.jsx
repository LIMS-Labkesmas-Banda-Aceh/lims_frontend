import React, { useState, useEffect, useMemo, useCallback } from "react";
import api from "@/api/axios.js";
import { getDetailedAge } from "@/utils/ageHelper";
import { useAuth } from "@/context/AuthContext";

import {
  Syringe,
  Clock,
  CheckCircle2,
  PlayCircle,
  Send,
  AlertCircle,
  Search,
  User,
  FlaskConical,
  ClipboardList,
  RefreshCw,
  Bug,
  Droplets,
  Beef,
  Microscope,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Loader2,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

import { toast } from "@/components/ui/toast";

export default function SamplerQueue({ onRefreshStats }) {
  // (Multi-Role & Read-Only)
  const { hasRole, isReadOnly: isReadOnlyManager } = useAuth();

  const [activeTab, setActiveTab] = useState("queue");
  const [dataList, setDataList] = useState([]);
  const [masterMap, setMasterMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [itemsPerPage, setItemsPerPage] = useState("25");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [regRes, masterRes] = await Promise.all([
        api.get("/registrations"),
        api.get("/master/pemeriksaan"),
      ]);

      if (masterRes.data.success) {
        const map = {};
        masterRes.data.data.forEach((item) => {
          map[item.nama_pemeriksaan.toLowerCase()] =
            item.nama_instalasi || item.kategori || "SAMPEL UMUM";
        });
        setMasterMap(map);
      }

      if (regRes.data.success) {
        // ✅ HANYA MEMUAT PASIEN MANDIRI (Sesuai alur bisnis)
        const relevantData = regRes.data.data.filter(
          (item) =>
            ["terdaftar", "proses_sampling"].includes(item.status) &&
            item.asal_sampel === "Mandiri",
        );
        setDataList(relevantData);
      }
    } catch (err) {
      console.error(err);
      toast.add({
        type: "error",
        title: "Gagal Memuat Data",
        description: "Gagal memuat antrian sampler dari server.",
      });
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, itemsPerPage]);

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
      if (inst) detectedInstalasi.add(inst.toUpperCase());
    });

    if (detectedInstalasi.size === 0) {
      return (
        <Badge variant="secondary" className="gap-1 rounded-md text-[10px]">
          <FlaskConical size={10} /> SAMPEL UMUM
        </Badge>
      );
    }

    return (
      <div className="flex flex-wrap gap-1.5">
        {Array.from(detectedInstalasi).map((inst) => {
          if (
            [
              "HEMATOLOGI",
              "KIMIA KLINIK",
              "IMUNOLOGI",
              "SEROLOGI",
              "KLINIK",
            ].some((c) => inst.includes(c))
          ) {
            return (
              <Badge
                key={inst}
                variant="outline"
                className="bg-red-50 text-red-700 border-red-200 gap-1 rounded-md text-[10px]"
              >
                <Droplets size={10} /> {inst}
              </Badge>
            );
          }
          if (inst.includes("URIN")) {
            return (
              <Badge
                key={inst}
                variant="outline"
                className="bg-yellow-50 text-yellow-700 border-yellow-200 gap-1 rounded-md text-[10px]"
              >
                <FlaskConical size={10} /> {inst}
              </Badge>
            );
          }
          if (
            ["VEKTOR", "PARASITOLOGI", "ENTOMOLOGI"].some((c) =>
              inst.includes(c),
            )
          ) {
            return (
              <Badge
                key={inst}
                variant="outline"
                className="bg-orange-50 text-orange-700 border-orange-200 gap-1 rounded-md text-[10px]"
              >
                <Bug size={12} /> {inst}
              </Badge>
            );
          }
          if (
            ["LINGKUNGAN", "AIR", "FISIKA", "LIMBAH"].some((c) =>
              inst.includes(c),
            )
          ) {
            return (
              <Badge
                key={inst}
                variant="outline"
                className="bg-blue-50 text-blue-700 border-blue-200 gap-1 rounded-md text-[10px]"
              >
                <Droplets size={10} /> {inst}
              </Badge>
            );
          }
          if (
            ["MAKANAN", "MINUMAN", "TOKSIKOLOGI", "KIMIA MAKANAN"].some((c) =>
              inst.includes(c),
            )
          ) {
            return (
              <Badge
                key={inst}
                variant="outline"
                className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1 rounded-md text-[10px]"
              >
                <Beef size={10} /> {inst}
              </Badge>
            );
          }
          if (
            ["BIOMOLEKULER", "PCR", "MIKROBIOLOGI", "BAKTERIOLOGI"].some((c) =>
              inst.includes(c),
            )
          ) {
            return (
              <Badge
                key={inst}
                variant="outline"
                className="bg-purple-50 text-purple-700 border-purple-200 gap-1 rounded-md text-[10px]"
              >
                <Microscope size={10} /> {inst}
              </Badge>
            );
          }
          return (
            <Badge
              key={inst}
              variant="outline"
              className="bg-slate-50 text-slate-600 border-slate-200 gap-1 rounded-md text-[10px]"
            >
              <FlaskConical size={10} /> {inst}
            </Badge>
          );
        })}
      </div>
    );
  };

  const processedData = useMemo(() => {
    let filtered = dataList.filter((item) => {
      const matchesTab =
        activeTab === "queue"
          ? item.status === "terdaftar"
          : item.status === "proses_sampling";
      const matchesSearch =
        item.nama_pasien.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.no_reg.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });

    filtered.sort((a, b) => {
      if (sortBy === "newest")
        return new Date(b.created_at) - new Date(a.created_at);
      if (sortBy === "oldest")
        return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === "name_asc")
        return a.nama_pasien.localeCompare(b.nama_pasien);
      if (sortBy === "urgent")
        return (b.catatan_tambahan ? 1 : 0) - (a.catatan_tambahan ? 1 : 0);
      return 0;
    });

    return filtered;
  }, [dataList, activeTab, searchQuery, sortBy]);

  const paginatedData = useMemo(() => {
    const limit = Number(itemsPerPage);
    const startIndex = (currentPage - 1) * limit;
    return processedData.slice(startIndex, startIndex + limit);
  }, [processedData, currentPage, itemsPerPage]);

  const totalPages =
    Math.ceil(processedData.length / Number(itemsPerPage)) || 1;

  const checkIsUnpaid = (item) => {
    return item.status_pembayaran === "belum_bayar";
  };

  const handleStartSampling = async (item) => {
    if (isReadOnlyManager) return;
    if (checkIsUnpaid(item)) {
      toast.add({
        type: "error",
        title: "Akses Ditolak",
        description: `Pasien ${item.no_reg} belum menyelesaikan administrasi di Kasir.`,
      });
      return;
    }

    try {
      await api.put(`/registrations/${item.id}/start-sampling`);
      toast.add({
        type: "success",
        title: "Proses Dimulai",
        description: `Mulai pengambilan sampel: ${item.no_reg}`,
      });
      fetchData();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error(err);
      toast.add({
        type: "error",
        title: "Terjadi Kesalahan",
        description:
          err.response?.data?.message || "Gagal memulai proses sampling.",
      });
    }
  };

  const handleSendToLab = async (id, noReg) => {
    if (isReadOnlyManager) return;
    try {
      await api.put(`/registrations/${id}/send-to-lab`);
      toast.add({
        type: "success",
        title: "Berhasil Dikirim",
        description: `Sampel ${noReg} diteruskan ke Laboratorium!`,
      });
      fetchData();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error(err);
      toast.add({
        type: "error",
        title: "Terjadi Kesalahan",
        description: err.response?.data?.message || "Gagal mengirim ke lab.",
      });
    }
  };

  const getCounts = (status) =>
    dataList.filter((i) => i.status === status).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in p-2 md:p-0 pb-10 relative">
      {/* Header Section */}
      <Card className="shadow-sm border-slate-200">
        <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-50 rounded-xl text-[#07b8a3]">
              <Syringe size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                Ruang Sampling {isReadOnlyManager && "(Read-Only)"}
              </h2>
              <p className="text-slate-500 text-sm font-medium">
                Petugas: Silakan proses pengambilan sampel fisik pasien mandiri.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-40">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full pl-9 h-10 border-slate-200 focus:ring-[#07b8a3]">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <ArrowUpDown size={16} />
                  </div>
                  <SelectValue placeholder="Urutkan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Terbaru</SelectItem>
                  <SelectItem value="oldest">Terlama</SelectItem>
                  <SelectItem value="name_asc">Nama (A-Z)</SelectItem>
                  <SelectItem value="urgent">Prioritas Catatan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="relative flex-1 md:w-64 w-full">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <Input
                type="text"
                placeholder="Cari Nama / No. Reg..."
                className="pl-10 h-10 border-slate-200 focus-visible:ring-[#07b8a3]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={fetchData}
              className="h-10 w-10 shrink-0 border-slate-200 text-slate-600 hover:text-[#07b8a3] hover:bg-teal-50 hidden md:flex"
              title="Refresh Antrian"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab("queue")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
            activeTab === "queue"
              ? "bg-white text-[#07b8a3] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <Clock size={16} />
          Antrian Baru
          <span
            className={`ml-1 px-2 py-0.5 rounded-md text-[10px] ${
              activeTab === "queue"
                ? "bg-teal-100 text-teal-800"
                : "bg-slate-200"
            }`}
          >
            {getCounts("terdaftar")}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("process")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
            activeTab === "process"
              ? "bg-white text-orange-600 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <FlaskConical size={16} />
          Sedang Sampling
          <span
            className={`ml-1 px-2 py-0.5 rounded-md text-[10px] ${
              activeTab === "process"
                ? "bg-orange-100 text-orange-700"
                : "bg-slate-200"
            }`}
          >
            {getCounts("proses_sampling")}
          </span>
        </button>
      </div>

      {/* Main Table Card */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Data Pasien
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Detail Pemeriksaan
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Status & Waktu
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">
                  Tindakan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-20">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Loader2 className="w-8 h-8 text-[#07b8a3] animate-spin" />
                      <p className="text-slate-400 text-sm font-medium">
                        Menyinkronkan data antrian...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-24">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle2 size={40} className="text-slate-300" />
                      </div>
                      <h3 className="text-slate-800 font-bold text-lg">
                        Tidak ada antrian
                      </h3>
                      <p className="text-slate-500 text-sm mt-1">
                        Semua pasien pada tahap ini telah selesai diproses.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 transition-colors group border-b border-slate-100 last:border-none"
                  >
                    {/* KOLOM 1: Identitas Pasien */}
                    <td className="px-6 py-5 align-top">
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm group-hover:border-[#07b8a3] group-hover:text-[#07b8a3] transition-all duration-300 shrink-0 mt-0.5">
                          <User size={20} strokeWidth={2} />
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-800 text-sm">
                              {item.nama_pasien}
                            </span>
                            <span className="text-slate-300 text-[10px]">
                              ●
                            </span>
                            <span className="text-teal-700 text-xs font-semibold">
                              {getDetailedAge(
                                item.tgl_lahir,
                                item.tgl_daftar,
                              ) || (item.umur ? `${item.umur} Thn` : "-")}
                            </span>
                            <span className="text-slate-300 text-[10px]">
                              ●
                            </span>
                            <span className="text-slate-500 text-xs font-medium uppercase">
                              {item.jenis_kelamin === "L"
                                ? "Laki-laki"
                                : item.jenis_kelamin === "P"
                                  ? "Perempuan"
                                  : item.jenis_kelamin}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-2 py-0.5 rounded-md shadow-sm">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Reg
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-700">
                                {item.no_reg}
                              </span>
                            </div>
                            {item.no_sampel_lab &&
                              item.no_sampel_lab !== "-" && (
                                <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md shadow-sm">
                                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                                    Lab
                                  </span>
                                  <span className="font-mono text-xs font-bold text-blue-700">
                                    {item.no_sampel_lab}
                                  </span>
                                </div>
                              )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* KOLOM 2: Pemeriksaan & Catatan */}
                    <td className="px-6 py-5 align-top">
                      <div className="flex flex-col gap-2.5 max-w-sm">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            {renderSampleBadges(item.jenis_pemeriksaan)}
                          </div>
                          <p
                            className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2"
                            title={item.jenis_pemeriksaan}
                          >
                            {item.jenis_pemeriksaan}
                          </p>
                        </div>
                        {item.catatan_tambahan && (
                          <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                            <ClipboardList
                              size={14}
                              className="mt-0.5 shrink-0 text-amber-500"
                            />
                            <span className="leading-relaxed font-semibold">
                              {item.catatan_tambahan}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Waktu & Status Pembayaran */}
                    <td className="px-6 py-5 align-top">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start gap-2">
                          <Clock
                            size={16}
                            className="text-slate-400 mt-0.5 shrink-0"
                          />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Waktu Daftar
                            </span>
                            <span className="text-sm font-bold text-slate-700">
                              {new Date(item.created_at).toLocaleTimeString(
                                "id-ID",
                                { hour: "2-digit", minute: "2-digit" },
                              )}{" "}
                              <span className="text-[10px] font-normal text-slate-500">
                                WIB
                              </span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium mt-0.5">
                              {new Date(item.created_at).toLocaleDateString(
                                "id-ID",
                                {
                                  weekday: "short",
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </div>
                        </div>
                        {checkIsUnpaid(item) ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-bold text-red-600 bg-red-50 border-red-200 gap-1.5 w-fit px-2.5 py-1"
                          >
                            <AlertCircle size={12} /> Menunggu Kasir
                          </Badge>
                        ) : item.status === "proses_sampling" ? (
                          <Badge
                            variant="outline"
                            className="text-xs font-bold text-blue-700 bg-blue-50 border-blue-200 gap-1.5 w-fit px-2.5 py-1"
                          >
                            <Syringe
                              size={14}
                              className="animate-pulse text-blue-500"
                            />{" "}
                            Sedang Diambil
                          </Badge>
                        ) : null}
                      </div>
                    </td>

                    {/* Aksi */}
                    <td className="px-6 py-5 align-top">
                      <div className="flex justify-end min-w-40">
                        {isReadOnlyManager ? (
                          <Badge
                            variant="outline"
                            className="text-slate-400 italic text-[10px] bg-slate-50 border-slate-200"
                          >
                            Read Only Mode
                          </Badge>
                        ) : item.status === "terdaftar" ? (
                          checkIsUnpaid(item) ? (
                            <Button
                              disabled
                              variant="outline"
                              className="bg-slate-50 text-slate-400 border-slate-200 font-bold text-xs h-9 w-full gap-2"
                            >
                              <Lock size={14} /> Terkunci
                            </Button>
                          ) : (
                            <Button
                              onClick={() => handleStartSampling(item)}
                              className="group relative overflow-hidden bg-[#07b8a3] hover:bg-[#058172] text-white pl-4 pr-11 py-2 h-9 rounded-xl text-xs font-bold shadow-md w-full justify-start"
                            >
                              <span>Proses Sampling</span>
                              <div className="absolute right-0 top-0 bottom-0 w-9 bg-teal-700/40 flex items-center justify-center group-hover:w-10 transition-all">
                                <PlayCircle size={16} />
                              </div>
                            </Button>
                          )
                        ) : (
                          <div className="flex flex-col gap-2 w-full">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white h-9 rounded-xl text-xs font-bold shadow-md w-full gap-2">
                                  <Send size={14} /> Teruskan Ke Lab
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-xl text-slate-800">
                                    Kirim Sampel ke Lab?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                                    Apakah sampel fisik untuk Registrasi{" "}
                                    <strong className="text-emerald-700">
                                      {item.no_reg}
                                    </strong>{" "}
                                    sudah lengkap dan siap dikirim?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="font-bold border-slate-200">
                                    Batal
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleSendToLab(item.id, item.no_reg)
                                    }
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                                  >
                                    Ya, Teruskan
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>

                            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-amber-600 bg-amber-50 py-1.5 rounded-lg border border-amber-200 mt-1">
                              <AlertCircle size={12} />
                              <span>Periksa Label</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Info & Pagination */}
        {!loading && processedData.length > 0 && (
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-slate-500">
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
              <span className="whitespace-nowrap">
                Total: {processedData.length} Pasien
              </span>
              <div className="flex items-center gap-2 pl-4 border-l border-slate-300">
                <span className="hidden sm:inline">Tampilkan:</span>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={(val) => setItemsPerPage(val)}
                >
                  <SelectTrigger className="h-8 w-20 bg-white focus:ring-[#07b8a3] font-semibold text-xs border-slate-200">
                    <SelectValue placeholder="10" />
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
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg border-slate-200 text-slate-600"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={14} />
              </Button>
              <span className="px-2">
                Halaman {currentPage} dari {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg border-slate-200 text-slate-600"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
