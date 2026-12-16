import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  KATEGORI_OPTIONS,
  BAGIAN_SUGGESTIONS,
  SUMBER_PEROLEHAN_OPTIONS,
  SUHU_SIMPAN_SUGGESTIONS,
} from "../utils/reagenConstants";
import { formatDateID } from "../utils/reagenFormatters";

/**
 * 1. MODAL TAMBAH KATALOG BARANG / REAGEN BARU
 */
export function CreateReagenModal({
  open,
  onOpenChange,
  form,
  setForm,
  onSubmit,
  isSubmitting,
  instalasiList,
}) {
  const hasInitialStock = Number(form.stok_awal) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-800">
            Tambah Katalog Barang / Reagen Gudang
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">
                Kode Katalog (Opsional)
              </Label>
              <Input
                placeholder="Auto: RGN-0001 / BMH-0001"
                value={form.kode_reagen}
                onChange={(e) =>
                  setForm({ ...form, kode_reagen: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs font-bold">Kategori Barang *</Label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold bg-white"
              >
                {KATEGORI_OPTIONS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold">
              Nama Barang / Reagen / BMHP{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              required
              placeholder="Contoh: Reagen Glukosa / Handscoon Nitril M / Alkohol 70%"
              value={form.nama_reagen}
              onChange={(e) =>
                setForm({ ...form, nama_reagen: e.target.value })
              }
              className="mt-1 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">Merk / Pabrikan</Label>
              <Input
                placeholder="Contoh: Merck / Sensi / Onemed"
                value={form.merk}
                onChange={(e) => setForm({ ...form, merk: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs font-bold">
                Satuan Pemakaian <span className="text-red-500">*</span>
              </Label>
              <Input
                required
                placeholder="Contoh: Kit, Botol, Box, Pcs, Liter"
                value={form.satuan}
                onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
          </div>

          {/* SUHU SIMPAN & NAMA SUPPLIER */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">Suhu Simpan</Label>
              <Input
                list="suhu-simpan-suggestions"
                placeholder="Contoh: 2°C - 8°C / Suhu Ruang"
                value={form.suhu_simpan}
                onChange={(e) =>
                  setForm({ ...form, suhu_simpan: e.target.value })
                }
                className="mt-1 text-xs"
              />
              <datalist id="suhu-simpan-suggestions">
                {SUHU_SIMPAN_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div>
              <Label className="text-xs font-bold">
                Nama Supplier / Penyedia
              </Label>
              <Input
                placeholder="Contoh: PT. Enseval / PT. Rajawali"
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">Peruntukan Instalasi</Label>
              <select
                value={form.instalasi_id}
                onChange={(e) =>
                  setForm({ ...form, instalasi_id: e.target.value })
                }
                className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold bg-white"
              >
                <option value="">Umum / Semua Instalasi</option>
                {instalasiList.map((ins) => (
                  <option key={ins.id} value={ins.id}>
                    {ins.nama_instalasi}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs font-bold">Batas Stok Minimum</Label>
              <Input
                type="number"
                step="0.01"
                value={form.stok_minimum}
                onChange={(e) =>
                  setForm({ ...form, stok_minimum: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
          </div>

          {/* STOK AWAL GUDANG (NO. BMN WAJIB JIKA STOK AWAL > 0, LOT & EXP OPSIONAL) */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-slate-700">
                Stok Awal Gudang (Opsional)
              </p>
              {hasInitialStock && (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                  No. BMN Wajib Diisi
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] font-semibold">Jumlah Awal</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.stok_awal}
                  onChange={(e) =>
                    setForm({ ...form, stok_awal: e.target.value })
                  }
                  className="mt-1 text-xs bg-white"
                />
              </div>
              <div>
                <Label className="text-[11px] font-bold">
                  No. Barang (No. BMN){" "}
                  {hasInitialStock && <span className="text-red-500">*</span>}
                </Label>
                <Input
                  required={hasInitialStock}
                  placeholder="Contoh: 3.05.02.01.004"
                  value={form.no_bmn}
                  onChange={(e) => setForm({ ...form, no_bmn: e.target.value })}
                  className="mt-1 text-xs font-mono bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label className="text-[11px] font-semibold">
                  Kategori Perolehan
                </Label>
                <select
                  value={form.sumber_perolehan}
                  onChange={(e) =>
                    setForm({ ...form, sumber_perolehan: e.target.value })
                  }
                  className="w-full h-9 mt-1 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold"
                >
                  {SUMBER_PEROLEHAN_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-[11px] font-semibold">
                  No. Lot (Opsional)
                </Label>
                <Input
                  placeholder="Non-Lot jika kosong"
                  value={form.no_lot}
                  onChange={(e) => setForm({ ...form, no_lot: e.target.value })}
                  className="mt-1 text-xs bg-white"
                />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">
                  Tgl Exp (Opsional)
                </Label>
                <Input
                  type="date"
                  value={form.tgl_kedaluwarsa}
                  onChange={(e) =>
                    setForm({ ...form, tgl_kedaluwarsa: e.target.value })
                  }
                  className="mt-1 text-xs bg-white"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Katalog"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * 2. MODAL INPUT STOK MASUK BARANG (NO. BMN WAJIB, LOT & EXP OPSIONAL)
 */
export function StockInModal({
  open,
  onOpenChange,
  selectedItem,
  form,
  setForm,
  onSubmit,
  isSubmitting,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-800">
            Input Barang Masuk Gudang
          </DialogTitle>
          <p className="text-xs text-slate-500">
            {selectedItem?.nama_reagen} ({selectedItem?.merk || "Tanpa Merk"})
          </p>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">
                No. Barang (No. BMN) <span className="text-red-500">*</span>
              </Label>
              <Input
                required
                placeholder="Contoh: 3.05.02.01.004"
                value={form.no_bmn}
                onChange={(e) => setForm({ ...form, no_bmn: e.target.value })}
                className="mt-1 text-xs font-mono"
              />
            </div>
            <div>
              <Label className="text-xs font-bold">
                Kategori Perolehan <span className="text-red-500">*</span>
              </Label>
              <select
                value={form.sumber_perolehan}
                onChange={(e) =>
                  setForm({ ...form, sumber_perolehan: e.target.value })
                }
                className="w-full h-10 mt-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold bg-white"
              >
                {SUMBER_PEROLEHAN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold">
              Nama Supplier / Asal Perolehan
            </Label>
            <Input
              placeholder="Contoh: PT. Kimia Farma / Hibah Kemenkes / Dinkes"
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              className="mt-1 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">
                Nomor Lot / Batch (Opsional)
              </Label>
              <Input
                placeholder="Kosongkan jika non-lot"
                value={form.no_lot}
                onChange={(e) => setForm({ ...form, no_lot: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs font-bold">
                Tgl Kedaluwarsa (Opsional)
              </Label>
              <Input
                type="date"
                value={form.tgl_kedaluwarsa}
                onChange={(e) =>
                  setForm({ ...form, tgl_kedaluwarsa: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">
                Jumlah Masuk ({selectedItem?.satuan}){" "}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0"
                value={form.jumlah}
                onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
                className="mt-1 text-xs font-bold"
              />
            </div>
            <div>
              <Label className="text-xs font-bold">Tanggal Masuk</Label>
              <Input
                type="date"
                value={form.tgl_masuk}
                onChange={(e) =>
                  setForm({ ...form, tgl_masuk: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold">Keterangan Tambahan</Label>
            <Input
              placeholder="Contoh: Kontrak Pengadaan APBN / BAST No. 12"
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              className="mt-1 text-xs"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Stok Masuk"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * 3. MODAL PENGAMBILAN BARANG OLEH PEGAWAI / INSTALASI
 */
export function WithdrawStockModal({
  open,
  onOpenChange,
  selectedItem,
  form,
  setForm,
  onSubmit,
  isSubmitting,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-800">
            Catat Pengambilan Barang Gudang
          </DialogTitle>
          <p className="text-xs text-slate-500">
            {selectedItem?.nama_reagen} • Sisa Stok:{" "}
            <b>
              {selectedItem?.stok_saat_ini} {selectedItem?.satuan}
            </b>
          </p>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3 py-2">
          <div>
            <Label className="text-xs font-bold">
              Pilih Batch / No. BMN & Lot (FEFO)
            </Label>
            <select
              value={form.batch_id}
              onChange={(e) => setForm({ ...form, batch_id: e.target.value })}
              className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold bg-white"
            >
              <option value="">Otomatis FEFO (Expired Terdekat)</option>
              {selectedItem?.batches?.map((b) => (
                <option key={b.id} value={b.id}>
                  BMN: {b.no_bmn || "-"} |{" "}
                  {b.no_lot && b.no_lot !== "NON-LOT"
                    ? `LOT: ${b.no_lot}`
                    : "Non-LOT"}{" "}
                  (Sisa: {b.stok_batch} |{" "}
                  {b.tgl_kedaluwarsa
                    ? `Exp: ${formatDateID(b.tgl_kedaluwarsa)}`
                    : "Non-Exp"}
                  )
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold">
                Nama Pegawai Pengambil <span className="text-red-500">*</span>
              </Label>
              <Input
                required
                placeholder="Nama lengkap pegawai..."
                value={form.nama_pengambil}
                onChange={(e) =>
                  setForm({ ...form, nama_pengambil: e.target.value })
                }
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs font-bold">
                Jumlah Diambil ({selectedItem?.satuan}){" "}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                max={selectedItem?.stok_saat_ini}
                required
                placeholder="0"
                value={form.jumlah}
                onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
                className="mt-1 text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold">
              Asal Instalasi / Timker / Bagian{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              required
              list="bagian-suggestions"
              placeholder="Ketik atau pilih bagian/instalasi..."
              value={form.bagian_instalasi}
              onChange={(e) =>
                setForm({ ...form, bagian_instalasi: e.target.value })
              }
              className="mt-1 text-xs"
            />
            <datalist id="bagian-suggestions">
              {BAGIAN_SUGGESTIONS.map((bg) => (
                <option key={bg} value={bg} />
              ))}
            </datalist>
          </div>

          <div>
            <Label className="text-xs font-bold">
              Keperluan / Keterangan Tambahan
            </Label>
            <Input
              placeholder="Contoh: Pemeriksaan rutin / kegiatan lapangan"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              className="mt-1 text-xs"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Pengambilan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * 4. MODAL PENYESUAIAN / BARANG RUSAK / EXPIRED
 */
export function AdjustStockModal({
  open,
  onOpenChange,
  selectedItem,
  form,
  setForm,
  onSubmit,
  isSubmitting,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-800">
            Penyesuaian / Barang Rusak / Expired
          </DialogTitle>
          <p className="text-xs text-slate-500">{selectedItem?.nama_reagen}</p>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3 py-2">
          <div>
            <Label className="text-xs font-bold">Jenis Pengurangan *</Label>
            <select
              value={form.jenis_transaksi}
              onChange={(e) =>
                setForm({ ...form, jenis_transaksi: e.target.value })
              }
              className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold bg-white"
            >
              <option value="RUSAK_EXPIRED">Barang Rusak / Kedaluwarsa</option>
              <option value="ADJUSTMENT">Penyesuaian Stok Opname</option>
            </select>
          </div>

          <div>
            <Label className="text-xs font-bold">Pilih Batch / No. BMN</Label>
            <select
              value={form.batch_id}
              onChange={(e) => setForm({ ...form, batch_id: e.target.value })}
              className="w-full h-10 mt-1 rounded-md border border-slate-200 px-3 text-xs font-semibold bg-white"
            >
              {selectedItem?.batches?.map((b) => (
                <option key={b.id} value={b.id}>
                  BMN: {b.no_bmn || "-"} |{" "}
                  {b.no_lot && b.no_lot !== "NON-LOT"
                    ? `LOT: ${b.no_lot}`
                    : "Non-Lot"}{" "}
                  (Sisa: {b.stok_batch})
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label className="text-xs font-bold">
              Jumlah Dikurangi ({selectedItem?.satuan}) *
            </Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.jumlah}
              onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
              className="mt-1 text-xs"
            />
          </div>

          <div>
            <Label className="text-xs font-bold">Alasan / Keterangan *</Label>
            <Input
              required
              placeholder="Contoh: Kemasan bocor / melewati masa exp"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              className="mt-1 text-xs"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Penyesuaian"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
