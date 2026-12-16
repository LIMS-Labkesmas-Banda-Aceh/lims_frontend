import React, { useState, useMemo } from "react";
import { Building2, FileSpreadsheet, Printer, CheckSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { buildGroupedReportRows } from "../utils/reagenExportUtils";

export function ReagenRecapTab({
  recapFilter,
  setRecapFilter,
  recapData,
  onPrintPDF,
  onExportExcel,
}) {
  const [txFilter, setTxFilter] = useState("all"); // "all" | "keluar" | "masuk"
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printConfig, setPrintConfig] = useState({
    txFilter: "all",
    includeMutasi: true,
    includeBagian: true,
  });

  const groupedRows = useMemo(
    () => buildGroupedReportRows(recapData, txFilter),
    [recapData, txFilter],
  );

  const handleOpenPrintModal = () => {
    setPrintConfig({
      txFilter,
      includeMutasi: true,
      includeBagian: true,
    });
    setIsPrintModalOpen(true);
  };

  const handleConfirmPrint = () => {
    setIsPrintModalOpen(false);
    onPrintPDF(printConfig);
  };

  return (
    <div className="space-y-5">
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Dari Tanggal
              </Label>
              <Input
                type="date"
                value={recapFilter.startDate}
                onChange={(e) =>
                  setRecapFilter({ ...recapFilter, startDate: e.target.value })
                }
                className="h-9 text-xs mt-1"
              />
            </div>
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Sampai Tanggal
              </Label>
              <Input
                type="date"
                value={recapFilter.endDate}
                onChange={(e) =>
                  setRecapFilter({ ...recapFilter, endDate: e.target.value })
                }
                className="h-9 text-xs mt-1"
              />
            </div>
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Bagian / Instalasi
              </Label>
              <Input
                placeholder="Semua bagian..."
                value={
                  recapFilter.bagian_instalasi === "all"
                    ? ""
                    : recapFilter.bagian_instalasi
                }
                onChange={(e) =>
                  setRecapFilter({
                    ...recapFilter,
                    bagian_instalasi: e.target.value || "all",
                  })
                }
                className="h-9 text-xs mt-1 w-44"
              />
            </div>
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Filter Tampilan Mutasi
              </Label>
              <select
                value={txFilter}
                onChange={(e) => setTxFilter(e.target.value)}
                className="h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 mt-1 block"
              >
                <option value="all">Semua (Masuk & Keluar)</option>
                <option value="keluar">Hanya Barang Keluar (Diambil)</option>
                <option value="masuk">Hanya Barang Masuk</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleOpenPrintModal}
              disabled={!recapData?.logs?.length}
              className="h-9 text-xs font-bold border-slate-300"
            >
              <Printer size={14} className="mr-1.5" /> Cetak PDF...
            </Button>
            <Button
              onClick={() => onExportExcel(txFilter)}
              disabled={!groupedRows.length}
              className="h-9 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
            >
              <FileSpreadsheet size={14} className="mr-1.5" /> Export Excel
              (.xlsx)
            </Button>
          </div>
        </CardContent>
      </Card>

      {recapData && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-slate-200">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-slate-500">
                  Total Unit Masuk
                </p>
                <h4 className="text-xl font-extrabold text-emerald-600 mt-1">
                  +{recapData.summary.total_masuk}
                </h4>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-slate-500">
                  Total Unit Diambil
                </p>
                <h4 className="text-xl font-extrabold text-blue-600 mt-1">
                  -{recapData.summary.total_ambil}
                </h4>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-slate-500">
                  Frekuensi Pengambilan
                </p>
                <h4 className="text-xl font-extrabold text-slate-800 mt-1">
                  {recapData.summary.count_transaksi_ambil} Kali
                </h4>
              </CardContent>
            </Card>
            <Card className="border-slate-200">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-slate-500">
                  Rusak / Expired
                </p>
                <h4 className="text-xl font-extrabold text-red-600 mt-1">
                  {recapData.summary.total_rusak_expired}
                </h4>
              </CardContent>
            </Card>
          </div>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-5">
              <h4 className="font-bold text-slate-800 text-sm mb-3">
                Rincian Mutasi Barang per Item & Lot (Preview Cetak)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                      <th className="py-2.5 px-2.5">No</th>
                      <th className="py-2.5 px-2.5">Kode Barang</th>
                      <th className="py-2.5 px-2.5">Nama Barang / Lot & Exp</th>
                      <th className="py-2.5 px-2.5 text-right">Stok Awal</th>
                      <th className="py-2.5 px-2.5 text-right">Masuk</th>
                      <th className="py-2.5 px-2.5 text-right">
                        Diambil / Keluar
                      </th>
                      <th className="py-2.5 px-2.5 text-right">Sisa Stok</th>
                      <th className="py-2.5 px-2.5">Tanggal</th>
                      <th className="py-2.5 px-2.5">Yang Mengambil</th>
                      <th className="py-2.5 px-2.5">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {groupedRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={10}
                          className="py-8 text-center text-slate-400"
                        >
                          Tidak ada transaksi yang sesuai dengan filter pada
                          periode ini.
                        </td>
                      </tr>
                    ) : (
                      groupedRows.map((r, idx) =>
                        r.rowType === "ITEM_HEADER" ? (
                          <tr
                            key={`hdr-${r.reagen_id}-${idx}`}
                            className="border-t-2 border-slate-300 bg-slate-100/90 font-semibold"
                          >
                            <td className="py-2.5 px-2.5 font-bold text-slate-700">
                              {r.no}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono font-bold text-[#07b8a3]">
                              {r.kode_barang}
                            </td>
                            <td className="py-2.5 px-2.5">
                              <span className="font-extrabold text-slate-800">
                                {r.nama_barang}
                              </span>
                              {r.merk && (
                                <span className="text-slate-500 ml-1">
                                  ({r.merk})
                                </span>
                              )}
                              <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-white">
                                TOTAL
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-bold text-slate-700">
                              {r.stok_awal} {r.satuan}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-bold text-emerald-600">
                              {r.stok_masuk > 0 ? `+${r.stok_masuk}` : "-"}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-bold text-blue-600">
                              {r.diambil_berapa > 0
                                ? `-${r.diambil_berapa}`
                                : "-"}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-extrabold text-slate-900">
                              {r.sisa_stok} {r.satuan}
                            </td>
                            <td className="py-2.5 px-2.5 text-slate-400">-</td>
                            <td className="py-2.5 px-2.5 text-slate-600 text-[11px]">
                              {r.yang_mengambil}
                            </td>
                            <td className="py-2.5 px-2.5 text-slate-500 text-[11px]">
                              {r.keterangan}
                            </td>
                          </tr>
                        ) : (
                          <tr
                            key={`lot-${r.reagen_id}-${idx}`}
                            className="bg-white hover:bg-slate-50/70"
                          >
                            <td className="py-2 px-2.5"></td>
                            <td className="py-2 px-2.5"></td>
                            <td className="py-2 px-2.5 pl-6 text-slate-700">
                              <span className="text-slate-400 mr-1">↳</span>
                              <span className="font-mono font-bold text-slate-800">
                                LOT: {r.no_lot}
                              </span>{" "}
                              <span className="text-slate-500">
                                • Exp: {r.tgl_exp}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 text-right text-slate-600">
                              {r.stok_awal} {r.satuan}
                            </td>
                            <td className="py-2 px-2.5 text-right font-bold text-emerald-600">
                              {r.stok_masuk > 0 ? `+${r.stok_masuk}` : "-"}
                            </td>
                            <td className="py-2 px-2.5 text-right font-bold text-blue-600">
                              {r.diambil_berapa > 0
                                ? `-${r.diambil_berapa}`
                                : "-"}
                            </td>
                            <td className="py-2 px-2.5 text-right font-semibold text-slate-700">
                              {r.sisa_stok} {r.satuan}
                            </td>
                            <td className="py-2 px-2.5 whitespace-nowrap text-slate-600">
                              {r.tanggal_diambil}
                            </td>
                            <td className="py-2 px-2.5 font-semibold text-slate-800">
                              {r.yang_mengambil}
                            </td>
                            <td className="py-2 px-2.5 text-slate-600">
                              {r.keterangan}
                            </td>
                          </tr>
                        ),
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-5">
              <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                <Building2 size={16} className="text-[#07b8a3]" /> Rekap
                Pengambilan Barang per Bagian / Instalasi
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                      <th className="py-2.5 px-3">Bagian / Instalasi</th>
                      <th className="py-2.5 px-3 text-center">
                        Frekuensi Pengambilan
                      </th>
                      <th className="py-2.5 px-3 text-right">
                        Total Kuantitas Diambil
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recapData.by_bagian.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="py-6 text-center text-slate-400"
                        >
                          Tidak ada pengambilan barang pada periode ini.
                        </td>
                      </tr>
                    ) : (
                      recapData.by_bagian.map((b, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-bold text-slate-800">
                            {b.bagian_instalasi}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {b.jumlah_transaksi}x transaksi
                          </td>
                          <td className="py-2.5 px-3 text-right font-extrabold text-blue-600">
                            {b.total_item_diambil}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* DIALOG PILIHAN CETAK PDF */}
      <Dialog open={isPrintModalOpen} onOpenChange={setIsPrintModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Printer size={18} className="text-[#07b8a3]" /> Pilih Opsi Cetak
              Laporan PDF
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">
                1. Jenis Transaksi yang Dicetak
              </Label>
              <select
                value={printConfig.txFilter}
                onChange={(e) =>
                  setPrintConfig({ ...printConfig, txFilter: e.target.value })
                }
                className="w-full h-10 rounded-md border border-slate-200 bg-slate-50 px-3 font-semibold text-slate-800"
              >
                <option value="all">
                  Semua Mutasi (Barang Masuk & Keluar)
                </option>
                <option value="keluar">
                  Hanya Barang Keluar (Pengambilan)
                </option>
                <option value="masuk">Hanya Barang Masuk (Penerimaan)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label className="font-bold text-slate-700 flex items-center gap-1.5">
                <CheckSquare size={14} className="text-[#07b8a3]" /> 2. Bagian
                Tabel yang Ingin Dicetak
              </Label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={printConfig.includeMutasi}
                  onChange={(e) =>
                    setPrintConfig({
                      ...printConfig,
                      includeMutasi: e.target.checked,
                    })
                  }
                  className="mt-0.5 rounded border-slate-300 text-[#07b8a3]"
                />
                <div>
                  <p className="font-bold text-slate-800">
                    Rincian Mutasi Barang per Item & Lot
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Menampilkan header nama barang, rincian nomor Lot & Exp,
                    stok awal, jumlah diambil/masuk, tanggal, dan nama
                    pengambil.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={printConfig.includeBagian}
                  onChange={(e) =>
                    setPrintConfig({
                      ...printConfig,
                      includeBagian: e.target.checked,
                    })
                  }
                  className="mt-0.5 rounded border-slate-300 text-[#07b8a3]"
                />
                <div>
                  <p className="font-bold text-slate-800">
                    Rekapitulasi Pengambilan per Bagian / Instalasi
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Ringkasan total frekuensi dan kuantitas barang yang diambil
                    oleh masing-masing instalasi/ruangan.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPrintModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={
                !printConfig.includeMutasi && !printConfig.includeBagian
              }
              onClick={handleConfirmPrint}
              className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
            >
              <Printer size={14} className="mr-1.5" /> Cetak Sekarang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
