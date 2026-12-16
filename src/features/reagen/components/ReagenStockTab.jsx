import React from "react";
import {
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  SlidersHorizontal,
  Trash2,
  Thermometer,
  Truck,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KATEGORI_OPTIONS } from "../utils/reagenConstants";
import { formatDateID } from "../utils/reagenFormatters";

export function ReagenStockTab({
  loading,
  items,
  instalasiList,
  searchQuery,
  setSearchQuery,
  filterKategori,
  setFilterKategori,
  filterInstalasi,
  setFilterInstalasi,
  canManageWarehouse,
  onOpenStockIn,
  onOpenWithdraw,
  onOpenAdjust,
  onDeleteItem,
}) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              placeholder="Cari nama barang, merk, supplier, kode katalog, No. BMN, atau No. Lot..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-50 focus:bg-white"
            />
          </div>

          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="h-10 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
          >
            <option value="all">Semua Kategori</option>
            {KATEGORI_OPTIONS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>

          <select
            value={filterInstalasi}
            onChange={(e) => setFilterInstalasi(e.target.value)}
            className="h-10 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
          >
            <option value="all">Semua Instalasi</option>
            {instalasiList.map((ins) => (
              <option key={ins.id} value={ins.id}>
                {ins.nama_instalasi}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#07b8a3]" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            Belum ada data barang/reagen yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-3">Kode, Nama & Suhu Simpan</th>
                  <th className="py-3 px-3">Merk, Supplier & Kategori</th>
                  <th className="py-3 px-3">Peruntukan Instalasi</th>
                  <th className="py-3 px-3">
                    Rincian No. BMN, Perolehan & Lot
                  </th>
                  <th className="py-3 px-3 text-right">Total Stok</th>
                  {canManageWarehouse && (
                    <th className="py-3 px-3 text-center">Aksi Gudang</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold text-[#07b8a3] bg-[#07b8a3]/10 px-1.5 py-0.5 rounded">
                          {item.kode_reagen}
                        </span>
                        {item.no_bmn && (
                          <span className="text-[10px] font-mono font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                            BMN: {item.no_bmn}
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-slate-800 mt-1 text-sm">
                        {item.nama_reagen}
                      </p>
                      {item.suhu_simpan && (
                        <p className="text-[11px] text-sky-700 font-medium flex items-center gap-1 mt-0.5">
                          <Thermometer size={12} /> {item.suhu_simpan}
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <p className="font-semibold text-slate-700">
                        {item.merk || "-"}
                      </p>
                      {item.supplier && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Truck size={11} /> {item.supplier}
                        </p>
                      )}
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {item.kategori?.replace("_", " ")}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {item.master_instalasi?.nama_instalasi || "Umum / Semua"}
                    </td>

                    <td className="py-3 px-3">
                      {item.batches?.length > 0 ? (
                        <div className="space-y-1.5">
                          {item.batches.map((b) => (
                            <div
                              key={b.id}
                              className={`text-[11px] px-2.5 py-1.5 rounded border flex flex-col gap-0.5 ${
                                b.is_expired
                                  ? "bg-red-50 border-red-200 text-red-700"
                                  : b.is_near_expired
                                    ? "bg-amber-50 border-amber-200 text-amber-700"
                                    : "bg-slate-50 border-slate-200 text-slate-700"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono font-bold text-[#07b8a3]">
                                  BMN: {b.no_bmn || "-"}
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                                  {b.sumber_perolehan?.replace("_", " ") ||
                                    "PEMBELIAN"}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-mono font-semibold">
                                  {b.no_lot && b.no_lot !== "NON-LOT"
                                    ? `LOT: ${b.no_lot}`
                                    : "Non-LOT"}
                                </span>
                                <span>
                                  {b.tgl_kedaluwarsa
                                    ? `Exp: ${formatDateID(b.tgl_kedaluwarsa)}`
                                    : "Non-Exp"}{" "}
                                  (<b>{b.stok_batch}</b>)
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">
                          Belum ada stok masuk
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      <span
                        className={`text-sm font-extrabold ${
                          item.is_low_stock ? "text-red-600" : "text-slate-800"
                        }`}
                      >
                        {item.stok_saat_ini} {item.satuan}
                      </span>
                      {item.is_low_stock && (
                        <span className="block text-[10px] font-bold text-red-500">
                          Min: {item.stok_minimum} {item.satuan}
                        </span>
                      )}
                    </td>

                    {canManageWarehouse && (
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenStockIn(item)}
                            className="h-8 px-2.5 text-[11px] font-bold border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          >
                            <ArrowDownToLine size={13} className="mr-1" />
                            Masuk
                          </Button>

                          <Button
                            size="sm"
                            onClick={() => onOpenWithdraw(item)}
                            disabled={item.stok_saat_ini <= 0}
                            className="h-8 px-2.5 text-[11px] font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
                          >
                            <ArrowUpFromLine size={13} className="mr-1" />
                            Ambil Barang
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onOpenAdjust(item)}
                            disabled={item.stok_saat_ini <= 0}
                            className="h-8 px-2 text-slate-400 hover:text-amber-600"
                            title="Penyesuaian / Rusak / Expired"
                          >
                            <SlidersHorizontal size={14} />
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDeleteItem(item)}
                            className="h-8 px-2 text-slate-400 hover:text-red-600 hover:bg-red-50"
                            title="Hapus / Nonaktifkan Katalog Barang"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
