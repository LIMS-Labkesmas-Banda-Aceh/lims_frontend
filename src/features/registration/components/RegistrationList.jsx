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

// --- Shadcn Components ---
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Helper Toast Adapter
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

  const [rowsLimit, setRowsLimit] = useState(isDashboard ? 5 : 25);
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
        <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-[9px] font-bold border border-purple-200">
          GRATIS
        </span>
      );
    }
    if (statusPembayaran === "sudah_bayar") {
      return (
        <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[9px] font-bold border border-emerald-200">
          SUDAH BAYAR
        </span>
      );
    }
    return (
      <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded text-[9px] font-bold border border-rose-200 animate-pulse">
        BELUM BAYAR
      </span>
    );
  };

  const StatusBadge = ({ status }) => {
    const styles = {
      selesai: "bg-green-100 text-green-700 border-green-200",
      terdaftar: "bg-blue-50 text-blue-700 border-blue-200",
      diterima_lab: "bg-indigo-50 text-indigo-700 border-indigo-200",
      proses_lab: "bg-yellow-50 text-yellow-700 border-yellow-200",
      selesai_uji: "bg-purple-50 text-purple-700 border-purple-200",
    };
    const style = styles[status] || "bg-gray-100 text-gray-600 border-gray-200";

    return (
      <span
        className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wide border ${style}`}
      >
        {status ? status.replace("_", " ") : "TERDAFTAR"}
      </span>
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

  const containerClass = isDashboard
    ? "overflow-hidden"
    : "bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden";

  return (
    <div
      className={
        isDashboard
          ? ""
          : "max-w-7xl mx-auto space-y-6 animate-fade-in p-2 md:p-0"
      }
    >
      {!isDashboard && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <FileText size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800 tracking-tight">
                  Data Registrasi
                </h2>
                <p className="text-gray-500 text-sm font-medium">
                  Kelola data pendaftaran pasien dan status pemeriksaan.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative group w-full md:w-40">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <ArrowUpDown size={16} />
                </div>
                <select
                  className="w-full pl-9 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-semibold text-gray-600 appearance-none cursor-pointer hover:bg-gray-50 transition-all shadow-sm"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="desc">Terbaru</option>
                  <option value="asc">Terlama</option>
                </select>
              </div>

              <div className="relative w-full md:w-64">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Cari Nama / No. Reg..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-gray-100 custom-scrollbar">
            <Filter size={16} className="text-gray-400 shrink-0 mr-2" />
            <button
              onClick={() => setSelectedInstalasiFilter("")}
              className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                selectedInstalasiFilter === ""
                  ? "bg-cyan-50 border-cyan-200 text-cyan-700 shadow-sm"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              SEMUA INSTALASI
            </button>
            {instalasiList.map((inst) => (
              <button
                key={inst.id}
                onClick={() => setSelectedInstalasiFilter(inst.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium border flex items-center gap-2 transition-all ${
                  selectedInstalasiFilter === inst.id
                    ? "bg-cyan-50 border-cyan-200 text-cyan-700 shadow-sm"
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {inst.kode_sampel && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-200 text-cyan-800">
                    {inst.kode_sampel}
                  </span>
                )}
                {inst.nama_instalasi.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={containerClass}>
        <div className="overflow-x-auto min-h-[150px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Info Pasien
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  No. Reg & Info
                </th>
                <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Pemeriksaan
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
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12">
                    <div className="flex flex-col items-center justify-center text-center">
                      <Search size={30} className="text-gray-300 mb-2" />
                      <p className="text-gray-400 text-sm">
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
                      className="hover:bg-blue-50/30 transition-colors group"
                    >
                      {/* Info Pasien */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-100 to-cyan-100 flex items-center justify-center text-blue-600 font-bold text-xs border border-blue-100 shrink-0">
                            {getInitials(namaDisplay)}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900 leading-tight">
                              {namaDisplay}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                              <span className="font-medium text-cyan-700">
                                {getDetailedAge(
                                  item.tgl_lahir,
                                  item.tgl_daftar,
                                ) || (item.umur ? `${item.umur} Thn` : "-")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* No Reg & Info */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <span className="font-mono text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                            {item.no_reg}
                          </span>
                          <div className="text-[10px] text-gray-500 font-medium">
                            Sampel:{" "}
                            <span className="text-gray-700 font-semibold">
                              {noSampelDisplay}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5 mt-0.5">
                            <div className="flex items-center gap-1 text-[10px] text-gray-500">
                              <CalendarDays
                                size={10}
                                className="text-gray-400"
                              />
                              {formatDateList(tglDaftar)}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-gray-500">
                              <MapPin size={10} className="text-gray-400" />
                              Asal:{" "}
                              <span className="font-semibold text-gray-600">
                                {asalSampel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Pemeriksaan */}
                      <td className="px-6 py-4">
                        <div
                          className="max-w-[180px] truncate font-medium text-gray-800 text-sm"
                          title={pemeriksaanDisplay}
                        >
                          {pemeriksaanDisplay}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-1 text-cyan-700 font-bold text-[11px]">
                            <Wallet size={10} />
                            {formatRupiah(item.total_biaya)}
                          </div>
                          <PaymentBadge
                            statusPembayaran={item.status_pembayaran}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <StatusBadge status={item.status} />
                      </td>

                      {/* Aksi */}
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center items-center gap-1">
                          {/* TERUSKAN KE LAB WITH ALERT DIALOG */}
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
                                  <button
                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                                    title="Kirim Langsung ke Lab (Sampel Rujukan)"
                                  >
                                    <Send size={18} />
                                  </button>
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
                            )}

                          <button
                            onClick={() => onViewDetail(item)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                            title="Lihat Detail"
                          >
                            <Eye size={18} />
                          </button>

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
                                  <button
                                    onClick={() => handleEdit(item.id)}
                                    className="p-2 text-amber-500 hover:bg-amber-50 rounded-xl transition-colors"
                                    title="Edit Registrasi"
                                  >
                                    <Edit size={18} />
                                  </button>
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
                                      <button
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                        title="Hapus Registrasi"
                                      >
                                        <Trash2 size={18} />
                                      </button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                                      <AlertDialogHeader>
                                        <AlertDialogTitle className="text-xl text-slate-800">
                                          Hapus Registrasi?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                                          Apakah Anda yakin ingin menghapus data
                                          registrasi{" "}
                                          <strong className="text-red-600">
                                            {item.no_reg}
                                          </strong>
                                          ? Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel className="font-bold border-slate-200">
                                          Batal
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() =>
                                            handleDelete(item.id, item.no_reg)
                                          }
                                          className="bg-red-600 hover:bg-red-700 text-white font-bold"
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
          <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex justify-between items-center text-xs font-bold text-gray-500">
            <span>Total: {processedData.length} Data</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-50"
              >
                <ChevronLeft size={14} />
              </button>
              <span>
                Hal {currentPage} / {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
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
    </div>
  );
}

RegistrationList.propTypes = {
  data: PropTypes.array.isRequired,
  onViewDetail: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  isDashboard: PropTypes.bool,
};
