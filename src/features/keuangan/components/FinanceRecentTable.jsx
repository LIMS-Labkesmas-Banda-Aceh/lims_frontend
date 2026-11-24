import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Check, FileText } from "lucide-react";
import { toast } from "react-toastify";
import { confirmPayment } from "../api/financeApi";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

export function FinanceRecentTable({ recentData = [], summary, refreshData }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmingId, setConfirmingId] = useState(null);

  const formatIDR = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  const formatAsalSampel = (asal) => {
    if (asal === "NON_PPC") return "Kesling (NON-PPC)";
    if (asal === "PPC") return "Kesling (PPC)";
    if (asal === "VEKTOR_BPP" || asal === "VEKTOR")
      return "Kesling (Vektor BPP)";
    return asal || "Mandiri";
  };

  const handleConfirmPayment = async (id, namaPasien) => {
    try {
      setConfirmingId(id);
      const res = await confirmPayment(id);
      if (res.success) {
        toast.success(`Pembayaran ${namaPasien} berhasil dikonfirmasi LUNAS!`);
        refreshData();
      }
    } catch (error) {
      console.error("Gagal konfirmasi:", error);
      toast.error(
        error.response?.data?.message || "Gagal mengonfirmasi pembayaran",
      );
    } finally {
      setConfirmingId(null);
    }
  };

  const filteredData = recentData.filter((item) => {
    if (statusFilter === "all") return true;
    return item.status_pembayaran === statusFilter;
  });

  return (
    <Card className="border-slate-200 shadow-sm print-table-container">
      <CardHeader className="print-hide border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <CardTitle className="text-lg text-slate-800">
            Rincian Transaksi Pasien / Pelanggan
          </CardTitle>
          <p className="text-xs text-slate-500 mt-1">
            Menampilkan {filteredData.length} data registrasi
          </p>
        </div>

        {/* Filter Status */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-medium self-stretch sm:self-auto">
          {[
            {
              id: "all",
              label: "Semua",
              count: null,
              activeColor: "text-slate-800",
            },
            {
              id: "belum_bayar",
              label: "Belum Bayar",
              count: summary?.unpaid_count,
              activeColor: "text-amber-700",
            },
            {
              id: "sudah_bayar",
              label: "Lunas",
              count: summary?.paid_count,
              activeColor: "text-[#07b8a3]",
            },
            {
              id: "gratis",
              label: "Gratis",
              count: summary?.free_count,
              activeColor: "text-purple-700",
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? `bg-white shadow-sm font-bold ${tab.activeColor}`
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab.label} {tab.count !== null && `(${tab.count || 0})`}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider print:bg-slate-100 print:text-black border-b border-slate-100">
                <th className="px-6 py-4 font-semibold print:py-2">
                  No Reg / Invoice
                </th>
                <th className="px-6 py-4 font-semibold print:py-2">Tanggal</th>
                <th className="px-6 py-4 font-semibold print:py-2">
                  Nama Pasien / Pelanggan & Jenis
                </th>
                <th className="px-6 py-4 font-semibold print:py-2 text-center">
                  Status Pembayaran
                </th>
                <th className="px-6 py-4 font-semibold text-right print:py-2">
                  Total Biaya
                </th>
                <th className="px-6 py-4 font-semibold text-center print:hide">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-slate-300">
              {filteredData.length > 0 ? (
                filteredData.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/50 transition-colors print:hover:bg-transparent"
                  >
                    <td className="px-6 py-4 print:py-2">
                      <div className="font-bold text-[#07b8a3] print:text-black">
                        {row.no_reg}
                      </div>
                      <div className="text-xs text-slate-400 print:text-slate-600">
                        {row.no_invoice || "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 print:text-black print:py-2">
                      {new Date(row.created_at).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-sm print:py-2">
                      <div className="font-medium text-slate-800 print:text-black">
                        {row.nama_pasien}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {formatAsalSampel(row.asal_sampel)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center print:py-2">
                      {row.status_pembayaran === "sudah_bayar" && (
                        <Badge
                          variant="outline"
                          className="bg-teal-50 text-[#07b8a3] border-teal-200"
                        >
                          <CheckCircle2 size={12} className="mr-1" /> Lunas
                        </Badge>
                      )}
                      {row.status_pembayaran === "belum_bayar" && (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-700 border-amber-200"
                        >
                          <AlertCircle size={12} className="mr-1" /> Belum Bayar
                        </Badge>
                      )}
                      {row.status_pembayaran === "gratis" && (
                        <Badge
                          variant="outline"
                          className="bg-purple-50 text-purple-700 border-purple-200"
                        >
                          Gratis
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800 text-right print:text-black print:py-2">
                      {formatIDR(row.total_biaya)}
                    </td>
                    <td className="px-6 py-4 text-center print:hide">
                      {row.status_pembayaran === "belum_bayar" ? (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              disabled={confirmingId === row.id}
                              className="bg-[#07b8a3] hover:bg-hover text-xs h-8 px-3"
                            >
                              <Check size={14} className="mr-1" /> Konfirmasi
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-xl text-slate-800">
                                Konfirmasi Pembayaran Lunas?
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                                Konfirmasi pelunasan sebesar{" "}
                                <strong className="text-slate-900">
                                  {formatIDR(row.total_biaya)}
                                </strong>{" "}
                                untuk{" "}
                                <strong className="text-slate-900">
                                  {row.nama_pasien}
                                </strong>{" "}
                                ({row.no_reg})?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="font-bold border-slate-200">
                                Batal
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() =>
                                  handleConfirmPayment(row.id, row.nama_pasien)
                                }
                                className="bg-[#07b8a3] hover:bg-hover text-white font-bold"
                              >
                                Ya, Konfirmasi Lunas
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      ) : (
                        <span className="text-xs text-slate-400 italic">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="p-3 bg-slate-50 rounded-full mb-3">
                        <FileText size={24} className="text-slate-400" />
                      </div>
                      <p className="text-slate-500 text-sm font-medium">
                        Belum ada transaksi pada kategori ini.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
