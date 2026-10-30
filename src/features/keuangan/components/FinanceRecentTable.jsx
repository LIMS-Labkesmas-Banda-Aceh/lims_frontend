import React, { useState } from "react";
import { formatRupiah, formatDate } from "@/lib/utils"; // Gunakan utilitas atau fungsi format Anda
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Printer, Clock } from "lucide-react";
import { InvoiceModal } from "./InvoiceModal";

export function FinanceRecentTable({ recentData, onRefreshNeeded }) {
  const [selectedRow, setSelectedRow] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = (row) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  return (
    <>
      <Card className="shadow-sm border-slate-200">
        <CardHeader className="border-b border-slate-100 bg-slate-50/50 pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-bold text-slate-800">
              Rincian Transaksi Terbaru
            </CardTitle>
            <Badge variant="secondary" className="bg-slate-100 text-slate-600">
              {recentData?.length || 0} Data
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4 font-semibold">No Registrasi</th>
                  <th className="px-6 py-4 font-semibold">Tanggal</th>
                  <th className="px-6 py-4 font-semibold">Nama Pasien</th>
                  <th className="px-6 py-4 font-semibold text-center">
                    Status Pembayaran
                  </th>
                  <th className="px-6 py-4 font-semibold text-right">
                    Total Biaya
                  </th>
                  <th className="px-6 py-4 font-semibold text-center">
                    Aksi Kasir
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentData?.length > 0 ? (
                  recentData.map((row) => {
                    // Logic Indikator Lunas vs Belum Lunas
                    const isGratis = row.status_pembayaran === "gratis";
                    const isPaid = row.no_invoice && row.no_invoice.length > 0;

                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-[#07b8a3]">
                            {row.no_reg}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">
                            {row.no_invoice || "Belum ada invoice"}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(row.created_at)}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-800">
                          {row.nama_pasien}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {isGratis ? (
                            <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200">
                              Gratis/Program
                            </Badge>
                          ) : isPaid ? (
                            <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200">
                              Lunas (Terbayar)
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200">
                              <Clock size={12} className="mr-1" /> Belum Dibayar
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-800 text-right">
                          {isGratis ? "Rp 0" : formatRupiah(row.total_biaya)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {/* Tombol Aksi Kasir - Hanya muncul jika harus bayar dan belum lunas */}
                          {!isGratis && !isPaid ? (
                            <Button
                              size="sm"
                              className="bg-[#07b8a3] hover:bg-[#058172] text-xs font-bold"
                              onClick={() => handleOpenModal(row)}
                            >
                              Proses Bayar
                            </Button>
                          ) : isPaid ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs font-bold text-slate-500 border-slate-200"
                            >
                              <Printer size={14} className="mr-1.5" /> Cetak
                              Ulang
                            </Button>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-slate-50 rounded-full mb-3">
                          <FileText size={24} className="text-slate-400" />
                        </div>
                        <p className="text-slate-500 text-sm font-medium">
                          Belum ada transaksi di periode ini.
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

      {/* Modal Invoice Kasir */}
      <InvoiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        rowData={selectedRow}
        onSuccess={onRefreshNeeded}
      />
    </>
  );
}
