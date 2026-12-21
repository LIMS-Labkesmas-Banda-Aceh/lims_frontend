import { useState, useMemo, useEffect } from "react";
import {
  Eye,
  Edit,
  Trash2,
  Wallet,
  FileText,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Send,
  Filter,
  CalendarDays,
  MapPin,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../api/axios.js";
import { toast } from "@/components/ui/toast";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { getDetailedAge } from "../../../utils/ageHelper.js";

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

export default function RegistrationList({
  data,
  onViewDetail,
  onRefresh,
  isDashboard = false,
}) {
  const { hasRole, isReadOnly: isReadOnlyManager } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [instalasiList, setInstalasiList] = useState([]);
  const [selectedInstalasiFilter, setSelectedInstalasiFilter] = useState("");

  useEffect(() => {
    const fetchInstalasi = async () => {
      try {
        const res = await api.get("/master/instalasi");
        if (res.data.success) {
          setInstalasiList(res.data.data);
        }
      } catch (error) {
        console.error("Gagal memuat data instalasi", error);
      }
    };
    fetchInstalasi();
  }, []);

  const [rowsLimit] = useState(isDashboard ? 5 : 25);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, rowsLimit, selectedInstalasiFilter]);

  const formatRupiah = (num) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num || 0);
  };

  const formatDateList = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleDelete = async (id, noReg) => {
    if (isReadOnlyManager) return;
    try {
      await api.delete(`/registrations/${id}`);
      showToast("success", "Berhasil", `Registrasi ${noReg} berhasil dihapus`);
      if (onRefresh) onRefresh();
    } catch (error) {
      showToast(
        "error",
        "Gagal Hapus",
        error.response?.data?.message || "Gagal menghapus registrasi",
      );
    }
  };

  const handleEdit = (id) => {
    navigate(`/registrations/edit/${id}`);
  };

  const handleSendToLab = async (id, noReg) => {
    if (isReadOnlyManager) return;
    try {
      const res = await api.put(`/registrations/${id}/send-to-lab`);
      if (res.data.success) {
        showToast(
          "success",
          "Berhasil",
          res.data.message ||
            `Sampel ${noReg} berhasil diteruskan ke Laboratorium`,
        );
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      console.error("Error sending to lab:", error);
      showToast(
        "error",
        "Gagal Kirim",
        error.response?.data?.message ||
          "Gagal mengirim sampel ke laboratorium",
      );
    }
  };

  const processedData = useMemo(() => {
    if (!data) return [];

    let result = [...data];

    if (selectedInstalasiFilter !== "") {
      const selectedInstalasiObj = instalasiList.find(
        (i) => i.id === selectedInstalasiFilter,
      );
      const targetKodeSampel =
        selectedInstalasiObj?.kode_sampel?.toLowerCase() || "";
      const targetNamaInstalasi =
        selectedInstalasiObj?.nama_instalasi?.toLowerCase() || "";

      result = result.filter((item) => {
        if (item.instalasi_id === selectedInstalasiFilter) return true;

        if (
          item.registration_details &&
          Array.isArray(item.registration_details)
        ) {
          const matchDetail = item.registration_details.some(
            (d) =>
              d.instalasi_id === selectedInstalasiFilter ||
              d.master_pemeriksaan?.instalasi_id === selectedInstalasiFilter,
          );
          if (matchDetail) return true;
        }

        if (item.kategori && targetNamaInstalasi) {
          const matchKategori = item.kategori
            .toLowerCase()
            .includes(targetNamaInstalasi.split(" ")[0]);
          if (matchKategori) return true;
        }

        if (item.no_sampel_lab || item.nomor_sampel) {
          const sampelStr = (
            item.no_sampel_lab ||
            item.nomor_sampel ||
            ""
          ).toLowerCase();
          if (targetKodeSampel && sampelStr.includes(targetKodeSampel)) {
            return true;
          }
        }

        return false;
      });
    }

    if (searchTerm && !isDashboard) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          (item.nama_pasien || item.nama_pelanggan)
            ?.toLowerCase()
            .includes(lowerTerm) ||
          item.no_reg?.toLowerCase().includes(lowerTerm) ||
          (item.no_sampel_lab || item.nomor_sampel)
            ?.toLowerCase()
            .includes(lowerTerm) ||
          (item.jenis_pemeriksaan || item.pengujian)
            ?.toLowerCase()
            .includes(lowerTerm),
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(
        a?.created_at || a?.tgl_daftar || a?.tgl_penerimaan,
      ).getTime();
      const dateB = new Date(
        b?.created_at || b?.tgl_daftar || b?.tgl_penerimaan,
      ).getTime();

      const timeA = Number.isNaN(dateA) ? 0 : dateA;
      const timeB = Number.isNaN(dateB) ? 0 : dateB;

      return sortOrder === "asc" ? timeA - timeB : timeB - timeA;
    });

    return result;
  }, [
    data,
    searchTerm,
    sortOrder,
    selectedInstalasiFilter,
    instalasiList,
    isDashboard,
  ]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsLimit;
    return processedData.slice(startIndex, startIndex + rowsLimit);
  }, [processedData, currentPage, rowsLimit]);

  const totalPages = Math.ceil(processedData.length / rowsLimit) || 1;

  const PaymentBadge = ({ statusPembayaran }) => {
    if (statusPembayaran === "gratis") {
      return (
        <Badge
          variant="outline"
          className="h-5 px-2 justify-center bg-purple-50 text-purple-700 border-purple-200 text-[9px] font-bold rounded whitespace-nowrap"
        >
          GRATIS
        </Badge>
      );
    }
    if (statusPembayaran === "sudah_bayar" || statusPembayaran === "lunas") {
      return (
        <Badge
          variant="outline"
          className="h-5 px-2 justify-center bg-teal-50 text-[#058172] border-teal-200 text-[9px] font-bold rounded whitespace-nowrap"
        >
          SUDAH BAYAR
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="h-5 px-2 justify-center bg-rose-50 text-rose-700 border-rose-200 text-[9px] font-bold rounded whitespace-nowrap"
      >
        BELUM BAYAR
      </Badge>
    );
  };

  const StatusBadge = ({ status }) => {
    const styles = {
      selesai: "bg-teal-50 text-[#058172] border-teal-200",
      terdaftar: "bg-blue-50 text-blue-700 border-blue-200",
      diterima_lab: "bg-indigo-50 text-indigo-700 border-indigo-200",
      proses_lab: "bg-amber-50 text-amber-700 border-amber-200",
      selesai_uji: "bg-purple-50 text-purple-700 border-purple-200",
    };
    const style =
      styles[status] || "bg-slate-100 text-slate-600 border-slate-200";

    return (
      <Badge
        variant="outline"
        className={`h-6 w-28 justify-center rounded text-[10px] uppercase font-bold tracking-wide whitespace-nowrap ${style}`}
      >
        {status ? status.replace("_", " ") : "TERDAFTAR"}
      </Badge>
    );
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div
      className={
        isDashboard ? "" : "max-w-7xl mx-auto space-y-4 animate-fade-in"
      }
    >
      {!isDashboard && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#07b8a3]/10 rounded-xl text-[#07b8a3]">
                  <FileText size={22} />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                    Data Registrasi
                  </h2>
                  <p className="text-slate-500 text-xs font-medium">
                    Kelola data pendaftaran pasien dan status pemeriksaan.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
                <div className="relative w-full sm:w-36">
                  <Select value={sortOrder} onValueChange={setSortOrder}>
                    <SelectTrigger className="h-9 w-full pl-8 text-xs font-semibold border-slate-200 bg-slate-50 hover:bg-white focus:ring-[#07b8a3]">
                      <ArrowUpDown
                        size={13}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <SelectValue placeholder="Urutkan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desc">Terbaru</SelectItem>
                      <SelectItem value="asc">Terlama</SelectItem>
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
              </div>
            </div>

            {instalasiList.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-slate-100 custom-scrollbar">
                <Filter size={13} className="text-slate-400 shrink-0 mr-1" />
                <Button
                  type="button"
                  size="sm"
                  variant={
                    selectedInstalasiFilter === "" ? "default" : "outline"
                  }
                  onClick={() => setSelectedInstalasiFilter("")}
                  className={`h-7 px-3 text-[10.5px] font-bold whitespace-nowrap ${
                    selectedInstalasiFilter === ""
                      ? "bg-[#07b8a3] hover:bg-[#058172] text-white border-[#07b8a3]"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  SEMUA INSTALASI
                </Button>
                {instalasiList.map((inst) => (
                  <Button
                    key={inst.id}
                    type="button"
                    size="sm"
                    variant={
                      selectedInstalasiFilter === inst.id
                        ? "default"
                        : "outline"
                    }
                    onClick={() => setSelectedInstalasiFilter(inst.id)}
                    className={`h-7 px-3 text-[10.5px] font-bold whitespace-nowrap gap-1.5 ${
                      selectedInstalasiFilter === inst.id
                        ? "bg-[#07b8a3] hover:bg-[#058172] text-white border-[#07b8a3]"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {inst.kode_sampel && (
                      <span
                        className={`px-1 py-0.2 rounded text-[9px] font-bold ${
                          selectedInstalasiFilter === inst.id
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {inst.kode_sampel}
                      </span>
                    )}
                    {inst.nama_instalasi.toUpperCase()}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card
        className={
          isDashboard
            ? "border-0 shadow-none rounded-none overflow-hidden"
            : "border-slate-200 shadow-sm overflow-hidden"
        }
      >
        <div className="overflow-x-auto min-h-[150px]">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Info Pasien
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  No. Reg & Info
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Pemeriksaan
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-2.5 text-[10.5px] font-bold text-slate-600 uppercase tracking-wider text-center w-36">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12">
                    <div className="flex flex-col items-center justify-center text-center">
                      <Search size={26} className="text-slate-300 mb-2" />
                      <p className="text-slate-400 text-xs font-medium">
                        Tidak ada data registrasi ditemukan.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => {
                  const namaDisplay =
                    item.nama_pasien || item.nama_pelanggan || "Tanpa Nama";
                  const pemeriksaanDisplay =
                    item.jenis_pemeriksaan || item.pengujian || "-";
                  const noSampelDisplay =
                    item.no_sampel_lab || item.nomor_sampel || "-";
                  const asalSampel = item.asal_sampel || "-";
                  const tglDaftar = item.tgl_daftar || item.created_at;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      {/* Info Pasien */}
                      <td className="px-4 py-3 align-top">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-[11px] border border-slate-200 shrink-0">
                            {getInitials(namaDisplay)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 text-xs leading-tight">
                              {namaDisplay}
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#058172]">
                              {getDetailedAge(
                                item.tgl_lahir,
                                item.tgl_daftar,
                              ) || (item.umur ? `${item.umur} Thn` : "-")}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* No Reg & Info */}
                      <td className="px-4 py-3 align-top">
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-flex h-5 items-center font-mono text-[10.5px] font-bold text-slate-700 bg-slate-100 px-2 rounded border border-slate-200">
                            {item.no_reg}
                          </span>
                          <div className="text-[10.5px] text-slate-500 font-medium">
                            Sampel:{" "}
                            <span className="text-slate-700 font-semibold font-mono">
                              {noSampelDisplay}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1 text-[10.5px] text-slate-500">
                              <CalendarDays
                                size={11}
                                className="text-slate-400"
                              />
                              {formatDateList(tglDaftar)}
                            </div>
                            <div className="flex items-center gap-1 text-[10.5px] text-slate-500">
                              <MapPin size={11} className="text-slate-400" />
                              Asal:{" "}
                              <span className="font-semibold text-slate-700">
                                {asalSampel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Pemeriksaan */}
                      <td className="px-4 py-3 align-top">
                        <div
                          className="max-w-[200px] truncate font-semibold text-slate-800 text-xs"
                          title={pemeriksaanDisplay}
                        >
                          {pemeriksaanDisplay}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <div className="flex items-center gap-1 text-[#058172] font-bold text-[11px]">
                            <Wallet size={11} />
                            {formatRupiah(item.total_biaya)}
                          </div>
                          <PaymentBadge
                            statusPembayaran={item.status_pembayaran}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 align-top">
                        <StatusBadge status={item.status} />
                      </td>

                      {/* Aksi */}
                      <td className="px-4 py-3 align-top text-center">
                        <div className="flex justify-center items-center gap-1">
                          {!isDashboard &&
                            !isReadOnlyManager &&
                            item.status === "terdaftar" &&
                            (item.asal_sampel === "Rujukan" ||
                              (["PPC", "NON_PPC", "VEKTOR"].includes(
                                item.asal_sampel,
                              ) &&
                                item.status_pembayaran === "gratis")) && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-[#07b8a3] hover:text-[#058172] hover:bg-teal-50"
                                    title="Kirim Langsung ke Lab (Sampel Rujukan)"
                                  >
                                    <Send size={15} />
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
                            )}

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onViewDetail(item)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            title="Lihat Detail"
                          >
                            <Eye size={15} />
                          </Button>

                          {!isDashboard && !isReadOnlyManager && (
                            <>
                              {(() => {
                                const isPaid =
                                  item.status_pembayaran === "sudah_bayar" ||
                                  item.status_pembayaran === "gratis" ||
                                  item.status_pembayaran === "lunas";

                                const isProcessed =
                                  item.status !== "terdaftar" || isPaid;

                                const canEdit =
                                  hasRole("admin") ||
                                  (!isProcessed && hasRole("input"));

                                if (!canEdit) return null;

                                return (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEdit(item.id)}
                                    className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                                    title="Edit Registrasi"
                                  >
                                    <Edit size={15} />
                                  </Button>
                                );
                              })()}

                              {(() => {
                                const isPaid =
                                  item.status_pembayaran === "sudah_bayar" ||
                                  item.status_pembayaran === "gratis" ||
                                  item.status_pembayaran === "lunas";

                                const canDelete =
                                  hasRole("admin") ||
                                  (!isPaid &&
                                    item.status === "terdaftar" &&
                                    hasRole("input"));

                                if (!canDelete) return null;

                                return (
                                  <AlertDialog key={`delete-${item.id}`}>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                        title="Hapus Registrasi"
                                      >
                                        <Trash2 size={15} />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                                      <AlertDialogHeader>
                                        <AlertDialogTitle className="text-base font-extrabold text-slate-800">
                                          Hapus Registrasi?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed">
                                          Apakah Anda yakin ingin menghapus data
                                          registrasi{" "}
                                          <strong className="text-red-600">
                                            {item.no_reg}
                                          </strong>
                                          ? Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel className="h-9 text-xs font-bold border-slate-200">
                                          Batal
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() =>
                                            handleDelete(item.id, item.no_reg)
                                          }
                                          className="h-9 text-xs bg-red-600 hover:bg-red-700 text-white font-bold"
                                        >
                                          Ya, Hapus
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                );
                              })()}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {processedData.length > 0 && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between items-center text-[11px] font-bold text-slate-500">
            <span>Total: {processedData.length} Data</span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-7 w-7 border-slate-200 text-slate-600"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={13} />
              </Button>
              <span className="px-1.5">
                Hal {currentPage} / {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-7 w-7 border-slate-200 text-slate-600"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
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

RegistrationList.propTypes = {
  data: PropTypes.array.isRequired,
  onViewDetail: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  isDashboard: PropTypes.bool,
};
