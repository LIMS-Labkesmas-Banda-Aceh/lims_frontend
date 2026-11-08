import React, { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  User,
  Syringe,
  FlaskConical,
  CheckSquare,
  ShieldCheck,
  Clock,
  FileText,
  MessageSquare,
  Send,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccLogTable({ logs = [] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Hitung data yang dipaginasi
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return logs.slice(startIndex, startIndex + itemsPerPage);
  }, [logs, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const totalData = logs.length;
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalData);

  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleString("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const renderWaStatusBadge = (status, sentAt, count = null) => {
    if (status === "success") {
      return (
        <div>
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Terkirim {count ? `(${count}x)` : ""}</span>
          </div>
          {sentAt && (
            <div className="text-[10px] text-gray-400 flex items-center justify-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{formatDate(sentAt)}</span>
            </div>
          )}
        </div>
      );
    }

    if (status === "failed") {
      return (
        <div>
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
            <XCircle className="w-3 h-3 text-red-600" />
            <span>Gagal / No. Salah</span>
          </div>
          {sentAt && (
            <div className="text-[10px] text-gray-400 flex items-center justify-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{formatDate(sentAt)}</span>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-500 border border-gray-200">
        <AlertCircle className="w-3 h-3 text-gray-400" />
        <span>
          {status === "pending" ? "Proses Pengiriman" : "Belum Dikirim"}
        </span>
      </div>
    );
  };

  return (
    <div className="rounded-md border bg-white overflow-hidden shadow-xs flex flex-col h-full">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-gray-50/80">
            <TableRow>
              <TableHead className="w-10 font-bold">No</TableHead>
              <TableHead className="font-bold">Sampel & Pasien</TableHead>
              <TableHead className="font-bold">Petugas Registrasi</TableHead>
              <TableHead className="font-bold">Petugas Sampling</TableHead>
              <TableHead className="font-bold text-center">
                WA Registrasi
              </TableHead>
              <TableHead className="font-bold">Analis / Input Lab</TableHead>
              <TableHead className="font-bold">Verifikator Lab</TableHead>
              <TableHead className="font-bold">Dokter / Validator</TableHead>
              <TableHead className="font-bold text-center">
                WA LHU Hasil
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-center py-8 text-gray-500"
                >
                  Belum ada data aktivitas / validasi.
                </TableCell>
              </TableRow>
            ) : (
              paginatedLogs.map((item, index) => (
                <TableRow key={item.id} className="hover:bg-gray-50/50">
                  {/* Penomoran yang benar menyesuaikan halaman */}
                  <TableCell className="font-medium text-gray-600">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </TableCell>

                  {/* Sampel & Pasien */}
                  <TableCell>
                    <div className="font-semibold text-cyan-700 font-mono text-xs">
                      {item.no_sampel_lab || item.nomor_sampel || "-"}
                    </div>
                    <div className="font-medium text-gray-800 text-xs">
                      {item.nama_pasien || item.nama_pelanggan || "-"}
                    </div>
                    {item.created_at && (
                      <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <FileText className="w-3 h-3 text-cyan-500" />
                        <span>{formatDate(item.created_at)}</span>
                      </div>
                    )}
                  </TableCell>

                  {/* Petugas Input Registrasi */}
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800">
                      <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>{item.petugas_input || "-"}</span>
                    </div>
                    {item.created_at && (
                      <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(item.created_at)}</span>
                      </div>
                    )}
                  </TableCell>

                  {/* Petugas Sampling */}
                  <TableCell>
                    {item.petugas_sampling ? (
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-purple-800">
                          <Syringe className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                          <span>{item.petugas_sampling}</span>
                        </div>
                        {item.waktu_sampling && (
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(item.waktu_sampling)}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">
                        - Belum Sampling -
                      </span>
                    )}
                  </TableCell>

                  {/* Status WA Registrasi */}
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center justify-center">
                      <MessageSquare className="w-3.5 h-3.5 text-blue-600 mb-1" />
                      {renderWaStatusBadge(
                        item.wa_reg_status,
                        item.wa_reg_sent_at,
                      )}
                    </div>
                  </TableCell>

                  {/* Analis / Input Hasil Lab */}
                  <TableCell>
                    {item.pemeriksa ? (
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800">
                          <FlaskConical className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                          <span>{item.pemeriksa}</span>
                        </div>
                        {item.waktu_pengambilan && (
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(item.waktu_pengambilan)}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">
                        - Belum Diuji -
                      </span>
                    )}
                  </TableCell>

                  {/* Verifikator Lab */}
                  <TableCell>
                    {item.verifikator ? (
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800">
                          <CheckSquare className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span>{item.verifikator}</span>
                        </div>
                        {item.verified_at && (
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(item.verified_at)}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">
                        - Belum Verifikasi -
                      </span>
                    )}
                  </TableCell>

                  {/* Dokter / Validator Final */}
                  <TableCell>
                    {item.validator ? (
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{item.validator}</span>
                        </div>
                        {item.validated_at && (
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(item.validated_at)}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">
                        - Belum Validasi -
                      </span>
                    )}
                  </TableCell>

                  {/* Status WA LHU Hasil */}
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Send className="w-3.5 h-3.5 text-emerald-600 mb-1" />
                      {renderWaStatusBadge(
                        item.wa_lhu_status,
                        item.wa_lhu_sent_at,
                        item.wa_sent_count,
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* FOOTER PAGINASI */}
      {totalData > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 border-t border-gray-100 gap-4 mt-auto">
          <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
            <span>Tampilkan:</span>
            <select
              className="border border-gray-200 rounded-md bg-white px-2 py-1 text-gray-700 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1); // Reset ke halaman pertama jika batas diubah
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="hidden sm:inline">
              Menampilkan {startItem}-{endItem} dari {totalData} data
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="w-8 h-8 rounded-lg border-gray-200 text-gray-600"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={16} />
            </Button>
            <span className="text-sm font-semibold text-gray-600 px-2">
              Hal {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="w-8 h-8 rounded-lg border-gray-200 text-gray-600"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
