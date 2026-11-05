import React, { useState } from "react";
import {
  User,
  Microscope,
  Calendar,
  Printer,
  DownloadCloud,
  UploadCloud,
  Trash2,
  Pencil,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Send,
  Loader2,
  CheckCheck,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/api/axios";
import { toast } from "@/components/ui/toast";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const StatusBadge = ({ status }) => {
  const getBadgeVariant = (s) => {
    switch (s) {
      case "selesai":
        return "default";
      case "selesai_uji":
        return "secondary";
      case "proses_lab":
        return "outline";
      default:
        return "secondary";
    }
  };

  const customStyle =
    status === "selesai"
      ? "bg-[#07b8a3] hover:bg-[#058172] text-white border-transparent"
      : status === "selesai_uji"
        ? "bg-blue-100 text-blue-700 hover:bg-blue-200 border-transparent"
        : status === "proses_lab"
          ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-transparent"
          : "";

  return (
    <Badge
      variant={getBadgeVariant(status)}
      className={`px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wide ${customStyle}`}
    >
      {status.replace("_", " ")}
    </Badge>
  );
};

export default function DataTable({
  loading,
  paginatedData,
  processedDataLength,
  searchTerm,
  user,
  handlePrintLHU,
  getSafeLhuUrl,
  setSelectedUploadData,
  setUploadModalOpen,
  handleDeleteCustomLHU,
  handleDelete,
  itemsPerPage,
  setItemsPerPage,
  currentPage,
  setCurrentPage,
  totalPages,
  onRefreshData,
}) {
  const navigate = useNavigate();
  const [sendingWaId, setSendingWaId] = useState(null);

  // Helper Multi-Role Check
  const hasRole = (...rolesToMatch) => {
    const userRoles = user?.roles || (user?.role ? [user.role] : []);
    return userRoles.some((r) => rolesToMatch.includes(r));
  };

  // Cek apakah user murni Kepala Labkesmas (View Only)
  const isReadOnlyManager =
    hasRole("kepala_labkesmas") &&
    !hasRole("admin", "manajemen", "input", "kasir");

  const handleSendWA = async (id, namaPasien, isCustom) => {
    const fileTypeInfo = isCustom ? "Custom Upload LHU" : "LHU Standar";
    if (!window.confirm(`Kirim PDF ${fileTypeInfo} ke WhatsApp ${namaPasien}?`))
      return;

    try {
      setSendingWaId(id);
      const res = await api.post(`/registrations/${id}/send-wa`);

      if (res.data.success) {
        toast.add({
          title: "Pengiriman WA Berhasil",
          description:
            res.data.message ||
            "File LHU berhasil terkirim ke WhatsApp pasien.",
        });
        if (onRefreshData) onRefreshData();
      } else {
        toast.add({
          title: "Gagal Mengirim WA",
          description:
            res.data.message ||
            "Cek nomor WhatsApp pasien atau status server WAHA.",
          variant: "destructive",
        });
        if (onRefreshData) onRefreshData();
      }
    } catch (error) {
      console.error("Gagal kirim WA:", error);
      const errorMsg =
        error.response?.data?.message ||
        "Terjadi kesalahan saat mengirim WA. Pastikan gateway aktif.";

      toast.add({
        title: "Kesalahan Server",
        description: errorMsg,
        variant: "destructive",
      });
      if (onRefreshData) onRefreshData();
    } finally {
      setSendingWaId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden print:hidden">
      <div className="overflow-x-auto min-h-[300px]">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow>
              <TableHead className="px-6 py-4 text-[11px] font-bold text-gray-500 uppercase tracking-wider h-auto">
                Informasi Pasien
              </TableHead>
              <TableHead className="px-6 py-4 text-[11px] font-bold text-gray-500 uppercase tracking-wider h-auto">
                Detail Laporan
              </TableHead>
              <TableHead className="px-6 py-4 text-[11px] font-bold text-gray-500 uppercase tracking-wider h-auto">
                Status & Pembayaran
              </TableHead>
              <TableHead className="px-6 py-4 text-[11px] font-bold text-gray-500 uppercase tracking-wider h-auto text-center">
                Tindakan
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="py-20 h-32">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-4 border-[#07b8a3] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-400 text-sm font-medium">
                      Memuat data laporan...
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-24 h-48">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle2 size={40} className="text-gray-300" />
                    </div>
                    <h3 className="text-gray-800 font-bold">
                      Data tidak ditemukan
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">
                      {searchTerm
                        ? "Tidak ada hasil pencarian."
                        : "Belum ada laporan data yang tersedia."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((item) => {
                const isCustomUpload =
                  item.link_hasil && item.link_hasil.includes("custom_lhu_");
                const waCount = item.wa_sent_count || 0;
                const waStatus = item.wa_lhu_status || "pending";

                return (
                  <TableRow
                    key={item.id}
                    className="hover:bg-[#07b8a3]/5 transition-colors group"
                  >
                    {/* INFO PASIEN */}
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 border border-gray-200 group-hover:border-[#07b8a3]/30 transition-all shrink-0">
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
                    </TableCell>

                    {/* DETAIL LAPORAN + BADGE STATUS WA */}
                    <TableCell className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-1.5 text-gray-700 text-xs font-semibold">
                          <Microscope size={14} className="text-[#07b8a3]" /> ID
                          Lab:{" "}
                          <span className="font-mono">
                            {item.no_sampel_lab || "-"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-400 text-[11px]">
                          <Calendar size={12} />{" "}
                          {new Date(item.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </div>

                        {/* BADGE STATUS PENGIRIMAN WA */}
                        <div className="mt-0.5">
                          {waStatus === "success" || waCount > 0 ? (
                            <Badge
                              variant="secondary"
                              className="bg-emerald-100 text-emerald-700 border-emerald-200 text-[10px] font-bold gap-1 px-2 py-0.5"
                            >
                              <CheckCheck
                                size={12}
                                className="text-emerald-600"
                              />
                              Terkirim ({waCount > 0 ? `${waCount}x` : "1x"})
                            </Badge>
                          ) : waStatus === "failed" ? (
                            <Badge
                              variant="destructive"
                              className="bg-red-100 text-red-700 border-red-200 text-[10px] font-bold gap-1 px-2 py-0.5"
                            >
                              <XCircle size={12} className="text-red-600" />
                              Gagal dikirim
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-gray-50 text-gray-500 border-gray-200 text-[10px] font-medium gap-1 px-2 py-0.5"
                            >
                              <AlertCircle
                                size={12}
                                className="text-gray-400"
                              />
                              Belum dikirim
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* STATUS HASIL & PEMBAYARAN */}
                    <TableCell className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={item.status} />

                        {/* BADGE PIPELINE STATUS PEMBAYARAN */}
                        <div className="mt-1">
                          {item.status_pembayaran === "sudah_bayar" ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                              <CheckCircle2 size={10} /> LUNAS
                            </span>
                          ) : item.status_pembayaran === "gratis" ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1">
                              GRATIS
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                              <AlertCircle size={10} /> BELUM BAYAR
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* TINDAKAN */}
                    <TableCell className="px-6 py-4">
                      <div className="flex justify-center gap-2 items-center">
                        {item.status === "selesai" ? (
                          <>
                            {/* Tombol Kirim LHU WA */}
                            {hasRole("manajemen", "admin") &&
                              !isReadOnlyManager && (
                                <Button
                                  size="sm"
                                  disabled={sendingWaId === item.id}
                                  onClick={() =>
                                    handleSendWA(
                                      item.id,
                                      item.nama_pasien,
                                      isCustomUpload,
                                    )
                                  }
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white h-7 px-2.5 text-xs shadow-md"
                                >
                                  {sendingWaId === item.id ? (
                                    <Loader2
                                      size={14}
                                      className="animate-spin mr-1"
                                    />
                                  ) : (
                                    <Send size={13} className="mr-1" />
                                  )}
                                  Kirim LHU
                                </Button>
                              )}

                            <Button
                              size="sm"
                              onClick={() => handlePrintLHU(item.id)}
                              className="bg-purple-600 hover:bg-purple-700 text-white h-7 px-3 text-xs shadow-md"
                            >
                              <Printer size={14} className="mr-1.5" /> Cetak
                            </Button>

                            {isCustomUpload ? (
                              <div className="flex items-center gap-1 bg-emerald-50/80 border border-emerald-200 p-1 rounded-lg ml-1">
                                <a
                                  href={getSafeLhuUrl(item.link_hasil)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded transition-colors"
                                  title="Download Custom LHU"
                                >
                                  <DownloadCloud size={14} />
                                </a>

                                {!isReadOnlyManager && (
                                  <>
                                    <div className="w-px h-3 bg-emerald-200"></div>
                                    <button
                                      onClick={() => {
                                        setSelectedUploadData(item);
                                        setUploadModalOpen(true);
                                      }}
                                      className="p-1 text-blue-600 hover:bg-blue-600 hover:text-white rounded transition-colors"
                                      title="Ganti Upload Custom LHU"
                                    >
                                      <UploadCloud size={14} />
                                    </button>
                                    <div className="w-px h-3 bg-emerald-200"></div>
                                    <button
                                      onClick={() =>
                                        handleDeleteCustomLHU(item.id)
                                      }
                                      className="p-1 text-red-600 hover:bg-red-600 hover:text-white rounded transition-colors"
                                      title="Hapus Custom LHU"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </>
                                )}
                              </div>
                            ) : (
                              !isReadOnlyManager && (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setSelectedUploadData(item);
                                    setUploadModalOpen(true);
                                  }}
                                  className="bg-cyan-600 hover:bg-cyan-700 text-white h-7 px-3 text-xs ml-1 shadow-md"
                                >
                                  <UploadCloud size={14} className="mr-1.5" />{" "}
                                  Upload
                                </Button>
                              )
                            )}
                          </>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-gray-400 italic font-normal text-[10px] bg-gray-50 border-gray-200"
                          >
                            {item.status === "selesai_uji"
                              ? "Menunggu Validasi"
                              : "Belum Selesai"}
                          </Badge>
                        )}

                        {/* Tombol Edit & Delete Pasien */}
                        {hasRole("manajemen", "admin") &&
                          !isReadOnlyManager && (
                            <div className="flex gap-1 ml-2 pl-2 border-l border-gray-200">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  navigate(`/registrations/edit/${item.id}`, {
                                    state: { restrictItems: true },
                                  })
                                }
                                className="h-7 w-7 text-gray-500 hover:bg-blue-100 hover:text-blue-600 rounded-lg"
                              >
                                <Pencil size={14} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(item.id)}
                                className="h-7 w-7 text-gray-500 hover:bg-red-100 hover:text-red-600 rounded-lg"
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION FOOTER */}
      {!loading && processedDataLength > 0 && (
        <div className="bg-gray-50/80 px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-gray-500">
          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
            <span className="whitespace-nowrap">
              Total: {processedDataLength} Data
            </span>
            <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
              <span className="text-gray-400 hidden sm:inline">Tampilkan:</span>
              <Select
                value={itemsPerPage.toString()}
                onValueChange={(val) => setItemsPerPage(Number(val))}
              >
                <SelectTrigger className="h-7 text-xs font-bold border-gray-200 focus:ring-[#07b8a3] w-[70px]">
                  <SelectValue />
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
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-7 w-7 border-gray-200 text-gray-500"
            >
              <ChevronLeft size={14} />
            </Button>
            <span className="px-2 font-medium">
              Halaman {currentPage} dari {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-7 w-7 border-gray-200 text-gray-500"
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}

      {/* BOTTOM INFO BAR */}
      {!loading && (
        <div className="bg-gray-100/50 px-6 py-2 border-t border-gray-200 text-[10px] text-gray-400 font-bold flex justify-end items-center gap-1 print:hidden">
          Sistem LIMS <ArrowRight size={10} /> Manajemen Data
        </div>
      )}
    </div>
  );
}
