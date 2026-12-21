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
  const { isReadOnly: isReadOnlyManager } = useAuth();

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
      setTimeout(() => setLoading(false), 300);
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
        <Badge
          variant="outline"
          className="bg-slate-100 text-slate-600 border-slate-200 gap-1 rounded text-[10px] font-bold"
        >
          <FlaskConical size={10} /> SAMPEL UMUM
        </Badge>
      );
    }

    return (
      <div className="flex flex-wrap gap-1">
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
                className="bg-red-50 text-red-700 border-red-200 gap-1 rounded text-[10px] font-bold"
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
                className="bg-amber-50 text-amber-700 border-amber-200 gap-1 rounded text-[10px] font-bold"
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
                className="bg-orange-50 text-orange-700 border-orange-200 gap-1 rounded text-[10px] font-bold"
              >
                <Bug size={10} /> {inst}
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
                className="bg-blue-50 text-blue-700 border-blue-200 gap-1 rounded text-[10px] font-bold"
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
                className="bg-teal-50 text-[#058172] border-teal-200 gap-1 rounded text-[10px] font-bold"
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
                className="bg-purple-50 text-purple-700 border-purple-200 gap-1 rounded text-[10px] font-bold"
              >
                <Microscope size={10} /> {inst}
              </Badge>
            );
          }
          return (
            <Badge
              key={inst}
              variant="outline"
              className="bg-slate-100 text-slate-600 border-slate-200 gap-1 rounded text-[10px] font-bold"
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

  const checkIsUnpaid = (item) => item.status_pembayaran === "belum_bayar";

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
    <div className="max-w-7xl mx-auto space-y-4 animate-fade-in">
      {/* Header & Toolbar */}
      <Card className="shadow-sm border-slate-200">
        <CardContent className="p-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#07b8a3]/10 rounded-xl text-[#07b8a3]">
              <Syringe size={22} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                Ruang Sampling {isReadOnlyManager && "(Read-Only)"}
              </h2>
              <p className="text-slate-500 text-xs font-medium">
                Proses pengambilan sampel fisik pasien mandiri.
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
                  <SelectItem value="urgent">Prioritas Catatan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="relative flex-1 sm:w-64 w-full">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={14}
              />
              <Input
                type="text"
                placeholder="Cari Nama / No. Reg..."
                className="h-9 pl-8 text-xs bg-slate-50 hover:bg-white border-slate-200 focus-visible:ring-[#07b8a3]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={fetchData}
              className="h-9 w-9 shrink-0 border-slate-200 text-slate-600"
              title="Refresh Antrian"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-fit gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("queue")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            activeTab === "queue"
              ? "bg-white text-[#058172] shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <Clock size={14} />
          Antrian Baru
          <span
            className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
              activeTab === "queue"
                ? "bg-[#07b8a3]/10 text-[#058172]"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {getCounts("terdaftar")}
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
          <FlaskConical size={14} />
          Sedang Sampling
          <span
            className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
              activeTab === "process"
                ? "bg-amber-100 text-amber-700"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {getCounts("proses_sampling")}
          </span>
        </button>
      </div>

      {/* Main Table Card */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[320px]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Data Pasien
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Detail Pemeriksaan
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Status & Waktu
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider text-center w-48">
                  Tindakan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-16">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 text-[#07b8a3] animate-spin" />
                      <p className="text-slate-400 text-xs font-medium">
                        Menyinkronkan data antrian...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16">
                    <div className="flex flex-col items-center justify-center text-center">
                      <CheckCircle2 size={32} className="text-slate-200 mb-2" />
                      <h3 className="text-slate-700 font-bold text-xs">
                        Tidak ada antrian
                      </h3>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Semua pasien pada tahap ini telah selesai diproses.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    {/* Identitas Pasien */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0 mt-0.5">
                          <User size={16} />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-800 text-xs">
                              {item.nama_pasien}
                            </span>
                            <span className="text-slate-300 text-[9px]">●</span>
                            <span className="text-[#058172] text-[11px] font-semibold">
                              {getDetailedAge(
                                item.tgl_lahir,
                                item.tgl_daftar,
                              ) || (item.umur ? `${item.umur} Thn` : "-")}
                            </span>
                            <span className="text-slate-300 text-[9px]">●</span>
                            <span className="text-slate-500 text-[11px] font-medium uppercase">
                              {item.jenis_kelamin === "L"
                                ? "L"
                                : item.jenis_kelamin === "P"
                                  ? "P"
                                  : item.jenis_kelamin}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-[11px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                              REG: {item.no_reg}
                            </span>
                            {item.no_sampel_lab &&
                              item.no_sampel_lab !== "-" && (
                                <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                                  LAB: {item.no_sampel_lab}
                                </span>
                              )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Pemeriksaan & Catatan */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="space-y-1.5 max-w-sm">
                        {renderSampleBadges(item.jenis_pemeriksaan)}
                        <p
                          className="text-[11px] text-slate-600 font-medium leading-relaxed line-clamp-2"
                          title={item.jenis_pemeriksaan}
                        >
                          {item.jenis_pemeriksaan}
                        </p>
                        {item.catatan_tambahan && (
                          <div className="inline-flex w-fit max-w-full items-start gap-1.5 text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-md border border-amber-200">
                            <ClipboardList
                              size={12}
                              className="mt-0.5 shrink-0 text-amber-500"
                            />
                            <span className="font-semibold break-words">
                              {item.catatan_tambahan}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Waktu & Status */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="space-y-2">
                        <div className="flex items-start gap-1.5">
                          <Clock
                            size={13}
                            className="text-[#07b8a3] mt-0.5 shrink-0"
                          />
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-700">
                              {new Date(item.created_at).toLocaleTimeString(
                                "id-ID",
                                { hour: "2-digit", minute: "2-digit" },
                              )}{" "}
                              <span className="text-[10px] font-normal text-slate-500">
                                WIB
                              </span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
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
                            className="text-[10px] font-bold text-red-600 bg-red-50 border-red-200 gap-1 w-fit px-2 py-0.5"
                          >
                            <AlertCircle size={11} /> Menunggu Kasir
                          </Badge>
                        ) : item.status === "proses_sampling" ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-bold text-amber-700 bg-amber-50 border-amber-200 gap-1 w-fit px-2 py-0.5"
                          >
                            <Syringe size={11} /> Sedang Diambil
                          </Badge>
                        ) : null}
                      </div>
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col items-stretch justify-center gap-1.5 w-40 mx-auto">
                        {isReadOnlyManager ? (
                          <Badge
                            variant="outline"
                            className="w-full justify-center text-slate-400 italic text-[10px] bg-slate-50 border-slate-200 h-8"
                          >
                            Read Only Mode
                          </Badge>
                        ) : item.status === "terdaftar" ? (
                          checkIsUnpaid(item) ? (
                            <Button
                              type="button"
                              disabled
                              variant="outline"
                              size="sm"
                              className="bg-slate-50 text-slate-400 border-slate-200 font-bold text-xs h-8 w-full justify-center gap-1.5"
                            >
                              <Lock size={13} /> Terkunci
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleStartSampling(item)}
                              className="bg-[#07b8a3] hover:bg-[#058172] text-white h-8 text-xs font-bold w-full justify-center gap-1.5"
                            >
                              <PlayCircle size={13} /> Proses Sampling
                            </Button>
                          )
                        ) : (
                          <>
                            <AlertDialog>
                              <AlertDialogTrigger asChild className="w-full">
                                <Button
                                  type="button"
                                  size="sm"
                                  className="bg-[#07b8a3] hover:bg-[#058172] text-white h-8 text-xs font-bold w-full justify-center gap-1.5"
                                >
                                  <Send size={13} /> Teruskan Ke Lab
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-base font-extrabold text-slate-800">
                                    Kirim Sampel ke Lab?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed">
                                    Apakah sampel fisik untuk Registrasi{" "}
                                    <strong className="text-[#058172]">
                                      {item.no_reg}
                                    </strong>{" "}
                                    sudah lengkap dan siap dikirim?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="h-9 text-xs font-bold border-slate-200">
                                    Batal
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleSendToLab(item.id, item.no_reg)
                                    }
                                    className="h-9 text-xs bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
                                  >
                                    Ya, Teruskan
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>

                            <div className="flex h-8 w-full items-center justify-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 rounded-md border border-amber-200 whitespace-nowrap">
                              <AlertCircle size={11} className="shrink-0" />
                              <span>Periksa Label</span>
                            </div>
                          </>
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
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] font-bold text-slate-500">
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
              <span className="whitespace-nowrap">
                Total: {processedData.length} Pasien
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
    </div>
  );
}
