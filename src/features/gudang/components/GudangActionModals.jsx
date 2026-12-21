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
  GUDANG_KATEGORI_OPTIONS,
  INSTALASI_SUGGESTIONS,
  SUHU_SIMPAN_SUGGESTIONS,
} from "../utils/gudangConstants";

export function EditBarangModal({
  open,
  onOpenChange,
  form,
  setForm,
  onSubmit,
  isSubmitting,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-800">
            Edit Data Katalog Barang
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3 py-2 text-xs">
          <div>
            <Label className="font-bold">Nama Barang / Reagen *</Label>
            <Input
              required
              value={form.nama_barang}
              onChange={(e) =>
                setForm({ ...form, nama_barang: e.target.value })
              }
              className="mt-1 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-bold">No. BMN Utama</Label>
              <Input
                value={form.no_bmn}
                onChange={(e) => setForm({ ...form, no_bmn: e.target.value })}
                className="mt-1 text-xs font-mono"
              />
            </div>
            <div>
              <Label className="font-bold">Kategori *</Label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                className="w-full h-10 mt-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold bg-white"
              >
                {GUDANG_KATEGORI_OPTIONS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-bold">Instalasi</Label>
              <Input
                list="edit-instalasi-list"
                value={form.instalasi}
                onChange={(e) =>
                  setForm({ ...form, instalasi: e.target.value })
                }
                className="mt-1 text-xs"
              />
              <datalist id="edit-instalasi-list">
                {INSTALASI_SUGGESTIONS.map((ins) => (
                  <option key={ins} value={ins} />
                ))}
              </datalist>
            </div>
            <div>
              <Label className="font-bold">Merk</Label>
              <Input
                value={form.merk}
                onChange={(e) => setForm({ ...form, merk: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="font-bold">Satuan *</Label>
              <Input
                required
                value={form.satuan}
                onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="font-bold">Stok Minimum</Label>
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
            <div>
              <Label className="font-bold">Suhu Simpan</Label>
              <Input
                list="edit-suhu-list"
                value={form.suhu_simpan}
                onChange={(e) =>
                  setForm({ ...form, suhu_simpan: e.target.value })
                }
                className="mt-1 text-xs"
              />
              <datalist id="edit-suhu-list">
                {SUHU_SIMPAN_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>
          <div>
            <Label className="font-bold">Supplier</Label>
            <Input
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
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
              {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PemusnahanModal({
  open,
  onOpenChange,
  item,
  form,
  setForm,
  onSubmit,
  isSubmitting,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-rose-700">
            Pemusnahan Barang / Rusak / Expired
          </DialogTitle>
          <p className="text-xs text-slate-500">
            {item?.nama_barang} • Sisa Stok:{" "}
            <b>
              {item?.stok_saat_ini} {item?.satuan}
            </b>
          </p>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3 py-2 text-xs">
          <div>
            <Label className="font-bold">Pilih Lot / No. BMN *</Label>
            <select
              required
              value={form.lot_id}
              onChange={(e) => setForm({ ...form, lot_id: e.target.value })}
              className="w-full h-10 mt-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold bg-white"
            >
              <option value="">-- Pilih Lot yang Dimusnahkan --</option>
              {(item?.lots || [])
                .filter((l) => Number(l.stok_lot) > 0)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    BMN: {l.no_bmn} |{" "}
                    {l.no_lot !== "NON-LOT" ? `Lot: ${l.no_lot}` : "Non-Lot"}{" "}
                    (Sisa: {l.stok_lot})
                  </option>
                ))}
            </select>
          </div>
          <div>
            <Label className="font-bold">
              Jumlah Dimusnahkan ({item?.satuan}) *
            </Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.jumlah}
              onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
              className="mt-1 text-xs font-bold"
            />
          </div>
          <div>
            <Label className="font-bold">Alasan / Nomor Berita Acara *</Label>
            <textarea
              required
              rows={2}
              placeholder="Contoh: Kedaluwarsa / kemasan bocor / BA Pemusnahan No. 05"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              className="w-full mt-1 rounded-md border border-slate-200 p-2 text-xs"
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
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              {isSubmitting ? "Memproses..." : "Musnahkan Barang"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
