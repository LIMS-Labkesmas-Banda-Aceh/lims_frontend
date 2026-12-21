import React from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";

const formatDateID = (date) => {
  if (!date) return "Non-Exp";
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusBadge = (sisaStok, stokMin) => {
  if (sisaStok <= 0) {
    return { label: "Habis", className: "bg-red-100 text-red-700" };
  }
  if (sisaStok <= stokMin) {
    return { label: "Menipis", className: "bg-amber-100 text-amber-700" };
  }
  return { label: "Aman", className: "bg-emerald-100 text-emerald-700" };
};

const getPeringatanBadge = (lot, stokMin, sisaLot) => {
  if (lot.is_expired) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 whitespace-nowrap">
        <AlertTriangle size={11} /> Kedaluwarsa
      </span>
    );
  }
  if (lot.is_near_expired) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 whitespace-nowrap">
        <Clock size={11} /> Exp &le; 60 hr
      </span>
    );
  }
  if (sisaLot <= stokMin) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 whitespace-nowrap">
        <AlertTriangle size={11} /> Segera Order
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 whitespace-nowrap">
      <CheckCircle2 size={11} /> Normal
    </span>
  );
};

export function MasterStokTable({
  items = [],
  canManage = false,
  onEdit,
  onDestroy,
  onDelete,
}) {
  return (
    <div className="w-full overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-sm">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-wide border-b border-slate-200">
            <th
              rowSpan={2}
              className="py-2.5 px-2.5 text-center border-r border-slate-200 sticky left-0 bg-slate-100 z-20 w-10"
            >
              No
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              Instalasi
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 sticky left-10 bg-slate-100 z-20 whitespace-nowrap"
            >
              Kode
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 min-w-[210px]"
            >
              Nama Barang / Reagen
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              No. BMN / Lot
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              Exp. Date
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              Merk
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              Supplier
            </th>
            <th
              colSpan={4}
              className="py-1.5 px-3 text-center border-b border-r border-slate-200 bg-emerald-50 text-emerald-800"
            >
              Sumber / Stok Masuk
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 text-right border-r border-slate-200 bg-sky-50 text-sky-800 whitespace-nowrap"
            >
              Distribusi
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 text-right border-r border-slate-200 bg-rose-50 text-rose-800 whitespace-nowrap"
            >
              Pemusnahan
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 text-right border-r border-slate-200 bg-slate-200/70 whitespace-nowrap"
            >
              Sisa Stok
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-2.5 text-center border-r border-slate-200 whitespace-nowrap"
            >
              Unit
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-2.5 text-right border-r border-slate-200 whitespace-nowrap"
            >
              Stok Min
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 text-center border-r border-slate-200 whitespace-nowrap"
            >
              Status
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              Suhu Ruang / Simpan
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap"
            >
              PIC (BMN)
            </th>
            <th
              rowSpan={2}
              className="py-2.5 px-3 text-center whitespace-nowrap"
            >
              Peringatan
            </th>
            {canManage && (
              <th
                rowSpan={2}
                className="py-2.5 px-3 text-center whitespace-nowrap border-l border-slate-200"
              >
                Aksi
              </th>
            )}
          </tr>

          <tr className="bg-emerald-50/70 text-emerald-900 text-[10px] font-bold uppercase border-b border-slate-200">
            <th className="py-1.5 px-2.5 text-right border-r border-slate-200 whitespace-nowrap">
              Stok Awal
            </th>
            <th className="py-1.5 px-2.5 text-right border-r border-slate-200 whitespace-nowrap">
              Pembelian
            </th>
            <th className="py-1.5 px-2.5 text-right border-r border-slate-200 whitespace-nowrap">
              Hibah
            </th>
            <th className="py-1.5 px-2.5 text-right border-r border-slate-200 whitespace-nowrap">
              Titipan Daerah
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {items.length === 0 ? (
            <tr>
              <td
                colSpan={canManage ? 22 : 21}
                className="py-10 text-center text-slate-400"
              >
                Belum ada data master stok gudang.
              </td>
            </tr>
          ) : (
            items.map((item, idx) => {
              const totalStatus = getStatusBadge(
                Number(item.stok_saat_ini || 0),
                Number(item.stok_minimum || 0),
              );
              const lots = item.lots || [];

              return (
                <React.Fragment key={item.id}>
                  {/* BARIS INDUK: NAMA BARANG + TOTAL GABUNGAN */}
                  <tr className="bg-slate-50/90 border-t-2 border-slate-300 font-semibold">
                    <td className="py-2.5 px-2.5 text-center border-r border-slate-200 sticky left-0 bg-slate-50 z-10 text-slate-700 font-bold">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap text-slate-700">
                      {item.instalasi || "-"}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 sticky left-10 bg-slate-50 z-10 font-mono font-bold text-[#07b8a3] whitespace-nowrap">
                      {item.kode_barang}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-extrabold text-slate-800">
                      {item.nama_barang}
                      <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-white">
                        {lots.length} LOT
                      </span>
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-400 text-[11px]">
                      (Rincian di bawah)
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-400">
                      -
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap">
                      {item.merk || "-"}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap">
                      {item.supplier || "-"}
                    </td>

                    {/* TOTAL 4 SUMBER MASUK */}
                    <td className="py-2.5 px-2.5 text-right border-r border-slate-200 tabular-nums font-bold">
                      {item.total_stok_awal || 0}
                    </td>
                    <td className="py-2.5 px-2.5 text-right border-r border-slate-200 tabular-nums text-emerald-700 font-bold">
                      {item.total_pembelian || 0}
                    </td>
                    <td className="py-2.5 px-2.5 text-right border-r border-slate-200 tabular-nums text-emerald-700 font-bold">
                      {item.total_hibah || 0}
                    </td>
                    <td className="py-2.5 px-2.5 text-right border-r border-slate-200 tabular-nums text-emerald-700 font-bold">
                      {item.total_titipan_daerah || 0}
                    </td>

                    <td className="py-2.5 px-3 text-right border-r border-slate-200 tabular-nums text-sky-700 font-bold">
                      {item.total_distribusi || 0}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 tabular-nums text-rose-700 font-bold">
                      {item.total_pemusnahan || 0}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 tabular-nums font-extrabold text-slate-900 bg-slate-200/60">
                      {item.stok_saat_ini || 0}
                    </td>
                    <td className="py-2.5 px-2.5 text-center border-r border-slate-200 text-slate-700 whitespace-nowrap">
                      {item.satuan}
                    </td>
                    <td className="py-2.5 px-2.5 text-right border-r border-slate-200 tabular-nums text-slate-600">
                      {item.stok_minimum}
                    </td>
                    <td className="py-2.5 px-3 text-center border-r border-slate-200">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${totalStatus.className}`}
                      >
                        {totalStatus.label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-600 whitespace-nowrap">
                      {item.suhu_simpan || "-"}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap">
                      {item.pic || "-"}
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-400">
                      -
                    </td>
                    {canManage && (
                      <td className="py-2 px-2.5 text-center border-l border-slate-200 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit?.(item)}
                            title="Edit Data Barang"
                            className="px-2 py-1 rounded text-[10px] font-bold bg-sky-50 text-sky-700 hover:bg-sky-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDestroy?.(item)}
                            disabled={Number(item.stok_saat_ini || 0) <= 0}
                            title="Musnahkan / Rusak / Expired"
                            className="px-2 py-1 rounded text-[10px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                          >
                            Musnahkan
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(item)}
                            title="Hapus Barang"
                            className="px-2 py-1 rounded text-[10px] font-bold bg-slate-100 text-slate-600 hover:bg-red-100 hover:text-red-700"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>

                  {/* SUB-BARIS: RINCIAN PER NO. BMN & LOT */}
                  {lots.map((lot) => {
                    const lotStatus = getStatusBadge(
                      Number(lot.stok_lot || 0),
                      Number(item.stok_minimum || 0),
                    );
                    return (
                      <tr
                        key={lot.id}
                        className="bg-white hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-2 px-2.5 border-r border-slate-100 sticky left-0 bg-white z-10" />
                        <td className="py-2 px-3 border-r border-slate-100" />
                        <td className="py-2 px-3 border-r border-slate-100 sticky left-10 bg-white z-10" />
                        <td className="py-2 px-3 border-r border-slate-100 pl-6 text-slate-500">
                          ↳ Rincian Batch / Lot
                        </td>
                        <td className="py-2 px-3 border-r border-slate-100 font-mono whitespace-nowrap">
                          <span className="font-bold text-[#07b8a3]">
                            BMN: {lot.no_bmn}
                          </span>
                          <span className="block text-[10px] text-slate-500">
                            {lot.no_lot && lot.no_lot !== "NON-LOT"
                              ? `Lot: ${lot.no_lot}`
                              : "Non-Lot"}
                          </span>
                        </td>
                        <td
                          className={`py-2 px-3 border-r border-slate-100 whitespace-nowrap ${
                            lot.is_expired
                              ? "text-red-600 font-bold"
                              : "text-slate-600"
                          }`}
                        >
                          {formatDateID(lot.tgl_kedaluwarsa)}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-100 text-slate-400">
                          -
                        </td>
                        <td className="py-2 px-3 border-r border-slate-100 text-slate-600 whitespace-nowrap">
                          {lot.supplier || "-"}
                        </td>

                        <td className="py-2 px-2.5 text-right border-r border-slate-100 tabular-nums">
                          {lot.stok_awal || 0}
                        </td>
                        <td className="py-2 px-2.5 text-right border-r border-slate-100 tabular-nums text-emerald-700">
                          {lot.pembelian || 0}
                        </td>
                        <td className="py-2 px-2.5 text-right border-r border-slate-100 tabular-nums text-emerald-700">
                          {lot.hibah || 0}
                        </td>
                        <td className="py-2 px-2.5 text-right border-r border-slate-100 tabular-nums text-emerald-700">
                          {lot.titipan_daerah || 0}
                        </td>

                        <td className="py-2 px-3 text-right border-r border-slate-100 tabular-nums text-sky-700">
                          {lot.distribusi || 0}
                        </td>
                        <td className="py-2 px-3 text-right border-r border-slate-100 tabular-nums text-rose-700">
                          {lot.pemusnahan || 0}
                        </td>
                        <td className="py-2 px-3 text-right border-r border-slate-100 tabular-nums font-bold text-slate-800 bg-slate-50">
                          {lot.stok_lot || 0}
                        </td>
                        <td className="py-2 px-2.5 text-center border-r border-slate-100 text-slate-500">
                          {item.satuan}
                        </td>
                        <td className="py-2 px-2.5 text-right border-r border-slate-100 text-slate-400">
                          -
                        </td>
                        <td className="py-2 px-3 text-center border-r border-slate-100">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${lotStatus.className}`}
                          >
                            {lotStatus.label}
                          </span>
                        </td>
                        <td className="py-2 px-3 border-r border-slate-100 text-slate-400">
                          -
                        </td>
                        <td className="py-2 px-3 border-r border-slate-100 text-slate-400">
                          -
                        </td>
                        <td className="py-2 px-3 text-center">
                          {getPeringatanBadge(
                            lot,
                            Number(item.stok_minimum || 0),
                            Number(lot.stok_lot || 0),
                          )}
                        </td>
                        {canManage && (
                          <td className="py-2 px-2.5 border-l border-slate-100" />
                        )}
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
