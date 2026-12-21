import React, { useState, useMemo } from "react";
import { Search, Printer } from "lucide-react";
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
import { printGudangLogsPDF } from "../utils/gudangExportUtils";

/**
 * Helper: Mengubah format tanggal ISO menjadi format lokal Indonesia (contoh: 21 Des 2026).
 * Jika tanggal kosong/null (barang tidak punya masa kedaluwarsa), tampilkan "Non-Exp".
 */
const formatDateID = (date) => {
  if (!date) return "Non-Exp";
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Komponen tabel log mutasi gudang (16 kolom termasuk Sisa Stok) lengkap dengan:
 * - Filter pencarian teks, jenis transaksi, dan rentang tanggal.
 * - Dialog pengaturan cetak PDF (pilihan format, pilah tanggal, & centang rekap instalasi terbanyak).
 */
export function GudangLogsTable({ logs = [], loading = false }) {
  // State untuk filter tabel utama
  const [search, setSearch] = useState("");
  const [jenisFilter, setJenisFilter] = useState("all"); // all | MASUK | AMBIL_BARANG | RUSAK_EXPIRED
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // State untuk dialog pengaturan cetak PDF
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printMode, setPrintMode] = useState("keluar"); // keluar | masuk | all
  const [printStartDate, setPrintStartDate] = useState("");
  const [printEndDate, setPrintEndDate] = useState("");
  const [includeTopInstalasi, setIncludeTopInstalasi] = useState(true);

  /**
   * Menyaring data log secara reaktif berdasarkan jenis transaksi,
   * rentang tanggal, dan kata kunci pencarian.
   */
  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      // 1. Filter berdasarkan jenis transaksi
      if (jenisFilter !== "all" && l.jenis_transaksi !== jenisFilter) {
        return false;
      }

      // 2. Filter berdasarkan rentang tanggal transaksi (YYYY-MM-DD)
      const logDate = l.created_at ? l.created_at.split("T")[0] : "";
      if (startDate && logDate < startDate) return false;
      if (endDate && logDate > endDate) return false;

      // 3. Filter berdasarkan kata kunci pencarian di berbagai kolom
      if (search.trim()) {
        const q = search.toLowerCase();
        const m = l.master_gudang || {};
        const lot = l.gudang_lot || {};
        const hay = [
          m.nama_barang,
          m.kode_barang,
          m.merk,
          m.instalasi,
          l.bagian_instalasi,
          l.no_bmn,
          lot.no_bmn,
          lot.no_lot,
          l.nama_pengambil,
          l.users?.fullname,
          l.supplier,
          l.catatan,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [logs, jenisFilter, startDate, endDate, search]);

  /**
   * Membuka dialog cetak PDF sekaligus menyinkronkan tanggal awal/akhir
   * dengan filter tanggal yang sedang aktif di tabel.
   */
  const handleOpenPrint = () => {
    setPrintStartDate(startDate);
    setPrintEndDate(endDate);
    setIsPrintOpen(true);
  };

  /**
   * Menutup dialog cetak lalu menjalankan fungsi pembuat PDF A4 Landscape
   * menggunakan seluruh data log yang disaring sesuai pengaturan di modal cetak.
   */
  const handleConfirmPrint = () => {
    setIsPrintOpen(false);
    printGudangLogsPDF(logs, {
      startDate: printStartDate,
      endDate: printEndDate,
      txMode: printMode,
      includeTopInstalasi,
    });
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="p-4 space-y-4">
        {/* Toolbar Filter Tabel & Tombol Buka Modal Cetak PDF */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-2.5 flex-1">
            {/* Input Pencarian */}
            <div className="min-w-[220px] flex-1">
              <Label className="text-[11px] font-bold text-slate-600">
                Pencarian
              </Label>
              <div className="relative mt-1">
                <Search
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  placeholder="Nama barang, kode, lot, instalasi, PIC..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 pl-8 text-xs bg-slate-50"
                />
              </div>
            </div>

            {/* Dropdown Jenis Transaksi */}
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Jenis Transaksi
              </Label>
              <select
                value={jenisFilter}
                onChange={(e) => setJenisFilter(e.target.value)}
                className="h-9 mt-1 block rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="all">Semua (Masuk & Keluar)</option>
                <option value="AMBIL_BARANG">Distribusi / Barang Keluar</option>
                <option value="MASUK">Barang Masuk</option>
                <option value="RUSAK_EXPIRED">Pemusnahan / Rusak</option>
              </select>
            </div>

            {/* Filter Tanggal Awal */}
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Dari Tanggal
              </Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 mt-1 text-xs bg-slate-50"
              />
            </div>

            {/* Filter Tanggal Akhir */}
            <div>
              <Label className="text-[11px] font-bold text-slate-600">
                Sampai Tanggal
              </Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-9 mt-1 text-xs bg-slate-50"
              />
            </div>
          </div>

          <Button
            onClick={handleOpenPrint}
            disabled={logs.length === 0}
            className="h-9 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
          >
            <Printer size={14} className="mr-1.5" /> Cetak PDF...
          </Button>
        </div>

        {/* Tabel Riwayat Log Mutasi (16 Kolom) */}
        <div className="w-full overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-[10.5px] font-bold uppercase border-b border-slate-200">
                <th className="py-2.5 px-2.5 text-center border-r border-slate-200">
                  No
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Tgl Distribusi
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Instalasi
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Kode
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 min-w-[180px]">
                  Nama Reagen / Barang
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Kode / Lot
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Expired Date
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Merk
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Kategori
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Supplier
                </th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200 whitespace-nowrap">
                  Qty Keluar / Masuk
                </th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200 whitespace-nowrap bg-slate-200/70">
                  Sisa Stok
                </th>
                <th className="py-2.5 px-2.5 text-center border-r border-slate-200 whitespace-nowrap">
                  Unit
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  PIC Pengirim
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  PIC Penerima
                </th>
                <th className="py-2.5 px-3 min-w-[150px]">Ket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={16} className="py-10 text-center text-slate-400">
                    Memuat riwayat log gudang...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={16} className="py-10 text-center text-slate-400">
                    Tidak ada data log yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((l, idx) => {
                  const m = l.master_gudang || {};
                  const lot = l.gudang_lot || {};
                  const isMasuk = l.jenis_transaksi === "MASUK";

                  // PIC Pengirim diambil dari petugas yang login/mencatat log
                  const picPengirim =
                    l.users?.fullname || l.users?.username || "-";

                  // Jika barang masuk, penerima adalah gudang beserta sumber perolehannya
                  const picPenerima = isMasuk
                    ? `Gudang (${l.sumber_perolehan?.replace("_", " ") || "Masuk"})`
                    : l.nama_pengambil || "-";

                  // Jika barang masuk, gunakan instalasi bawaan katalog; jika keluar, gunakan instalasi pengambil
                  const instalasi = isMasuk
                    ? m.instalasi || "-"
                    : l.bagian_instalasi || m.instalasi || "-";

                  // Ambil sisa stok dari lot terkait, atau fallback ke total stok katalog
                  const sisaStok =
                    lot.stok_lot !== undefined && lot.stok_lot !== null
                      ? Number(lot.stok_lot)
                      : m.stok_saat_ini !== undefined &&
                          m.stok_saat_ini !== null
                        ? Number(m.stok_saat_ini)
                        : "-";

                  return (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-2.5 text-center border-r border-slate-100 text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        {formatDateID(l.created_at)}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-700">
                        {instalasi}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 font-mono font-bold text-[#07b8a3] whitespace-nowrap">
                        {m.kode_barang || "-"}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 font-bold text-slate-800">
                        {m.nama_barang || "-"}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 font-mono text-slate-600 whitespace-nowrap">
                        <span className="font-semibold text-slate-800">
                          {lot.no_bmn || l.no_bmn || "-"}
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          {lot.no_lot && lot.no_lot !== "NON-LOT"
                            ? `Lot: ${lot.no_lot}`
                            : "Non-Lot"}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        {formatDateID(lot.tgl_kedaluwarsa)}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        {m.merk || "-"}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        {m.kategori?.replace("_", " ") || "-"}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-600">
                        {l.supplier || m.supplier || "-"}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right border-r border-slate-100 font-extrabold tabular-nums whitespace-nowrap ${
                          isMasuk ? "text-emerald-600" : "text-sky-700"
                        }`}
                      >
                        {isMasuk ? "+" : "-"}
                        {l.jumlah}
                      </td>
                      <td className="py-2.5 px-3 text-right border-r border-slate-100 font-bold text-slate-800 bg-slate-50/70 tabular-nums whitespace-nowrap">
                        {sisaStok}
                      </td>
                      <td className="py-2.5 px-2.5 text-center border-r border-slate-100 text-slate-600 whitespace-nowrap">
                        {m.satuan || "-"}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap text-slate-700">
                        {picPengirim}
                      </td>
                      <td className="py-2.5 px-3 border-r border-slate-100 whitespace-nowrap font-semibold text-slate-800">
                        {picPenerima}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {l.catatan || "-"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>

      {/* Dialog Pengaturan Cetak Laporan PDF */}
      <Dialog open={isPrintOpen} onOpenChange={setIsPrintOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Printer size={17} className="text-[#07b8a3]" /> Pengaturan Cetak
              Laporan PDF
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3.5 py-2 text-xs">
            {/* Pilihan Format Laporan */}
            <div>
              <Label className="font-bold text-slate-700">Format Laporan</Label>
              <select
                value={printMode}
                onChange={(e) => setPrintMode(e.target.value)}
                className="w-full h-10 mt-1 rounded-md border border-slate-200 bg-slate-50 px-3 font-semibold text-slate-800"
              >
                <option value="keluar">Hanya Barang Keluar / Distribusi</option>
                <option value="masuk">Hanya Barang Masuk / Penerimaan</option>
                <option value="all">Semua Mutasi (Masuk & Keluar)</option>
              </select>
            </div>

            {/* Pilah Rentang Tanggal Laporan */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="font-bold text-slate-700">Dari Tanggal</Label>
                <Input
                  type="date"
                  value={printStartDate}
                  onChange={(e) => setPrintStartDate(e.target.value)}
                  className="h-9 mt-1 text-xs bg-slate-50"
                />
              </div>
              <div>
                <Label className="font-bold text-slate-700">
                  Sampai Tanggal
                </Label>
                <Input
                  type="date"
                  value={printEndDate}
                  onChange={(e) => setPrintEndDate(e.target.value)}
                  className="h-9 mt-1 text-xs bg-slate-50"
                />
              </div>
            </div>

            {/* Checkbox Opsional: Rekap Instalasi Pengambil Terbanyak */}
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/80 transition-colors">
              <input
                type="checkbox"
                checked={includeTopInstalasi}
                onChange={(e) => setIncludeTopInstalasi(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#07b8a3] focus:ring-[#07b8a3]"
              />
              <div>
                <span className="font-bold text-slate-800 block">
                  Sertakan Rekap Instalasi Pengambil Terbanyak
                </span>
                <span className="text-[10.5px] text-slate-500">
                  Menampilkan tabel peringkat instalasi/bagian berdasarkan total
                  kuantitas dan frekuensi pengambilan di bawah tabel utama.
                </span>
              </div>
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPrintOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={handleConfirmPrint}
              className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
            >
              <Printer size={14} className="mr-1.5" /> Cetak Sekarang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
