import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TRANSACTION_BADGE_MAP } from "../utils/reagenConstants";
import { formatDateID, formatDateTimeID } from "../utils/reagenFormatters";

export function ReagenLogsTab({ logs, logTypeFilter, setLogTypeFilter }) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-slate-800 text-sm">
            Log Transaksi Keluar-Masuk Barang Gudang
          </h3>
          <select
            value={logTypeFilter}
            onChange={(e) => setLogTypeFilter(e.target.value)}
            className="h-9 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
          >
            <option value="all">Semua Jenis Transaksi</option>
            <option value="AMBIL_BARANG">Pengambilan Barang Pegawai</option>
            <option value="MASUK">Barang Masuk / Penerimaan</option>
            <option value="RUSAK_EXPIRED">Rusak / Kedaluwarsa</option>
            <option value="ADJUSTMENT">Penyesuaian Stok</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-3">Waktu</th>
                <th className="py-3 px-3">Jenis</th>
                <th className="py-3 px-3">Nama Barang, No. BMN & Lot</th>
                <th className="py-3 px-3 text-right">Jumlah</th>
                <th className="py-3 px-3">Pengambil & Bagian/Instalasi</th>
                <th className="py-3 px-3">Keterangan / Sumber</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Belum ada riwayat mutasi stok.
                  </td>
                </tr>
              ) : (
                logs.map((l) => {
                  const badge =
                    TRANSACTION_BADGE_MAP[l.jenis_transaksi] ||
                    TRANSACTION_BADGE_MAP.ADJUSTMENT;
                  const noBmn =
                    l.no_bmn ||
                    l.reagen_batch?.no_bmn ||
                    l.master_reagen?.no_bmn ||
                    "-";
                  const noLot = l.reagen_batch?.no_lot;
                  const tglExp = l.reagen_batch?.tgl_kedaluwarsa;

                  return (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 whitespace-nowrap text-slate-500">
                        {formatDateTimeID(l.created_at)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-800">
                          {l.master_reagen?.nama_reagen}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          <span className="font-mono font-bold text-[#07b8a3]">
                            BMN: {noBmn}
                          </span>{" "}
                          •{" "}
                          {noLot && noLot !== "NON-LOT"
                            ? `LOT: ${noLot}`
                            : "Non-LOT"}
                          {tglExp
                            ? ` (Exp: ${formatDateID(tglExp)})`
                            : " (Non-Exp)"}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-right font-extrabold">
                        <span
                          className={
                            l.jenis_transaksi === "MASUK"
                              ? "text-emerald-600"
                              : "text-slate-800"
                          }
                        >
                          {l.jenis_transaksi === "MASUK" ? "+" : "-"}
                          {l.jumlah} {l.master_reagen?.satuan}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {l.nama_pengambil ? (
                          <div>
                            <p className="font-bold text-slate-800">
                              {l.nama_pengambil}
                            </p>
                            <p className="text-[11px] text-[#07b8a3] font-semibold">
                              {l.bagian_instalasi}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">
                            {l.sumber_perolehan
                              ? `Perolehan: ${l.sumber_perolehan.replace("_", " ")}`
                              : "-"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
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
    </Card>
  );
}
