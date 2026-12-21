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
  SUMBER_PEROLEHAN_OPTIONS,
  INSTALASI_SUGGESTIONS,
  SUHU_SIMPAN_SUGGESTIONS,
} from "../utils/gudangConstants";

export function GudangInputModal({
  open,
  onOpenChange,
  existingItems = [],
  form,
  setForm,
  onSubmit,
  isSubmitting,
}) {
  const handleNamaChange = (val) => {
    const matched = existingItems.find(
      (it) => it.nama_barang.toLowerCase() === val.trim().toLowerCase(),
    );
    setForm({
      ...form,
      nama_barang: val,
      gudang_id: matched ? matched.id : null,
      kategori: matched ? matched.kategori : form.kategori,
      merk: matched?.merk || form.merk,
      satuan: matched?.satuan || form.satuan,
      instalasi: matched?.instalasi || form.instalasi,
      suhu_simpan: matched?.suhu_simpan || form.suhu_simpan,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-800">
            Input Barang Masuk Gudang BMN
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-3 py-2 text-xs">
          {/* AUTOCOMPLETE NAMA BARANG */}
          <div>
            <Label className="font-bold">
              Nama Barang / Reagen <span className="text-red-500">*</span>
            </Label>
            <Input
              required
              list="gudang-nama-barang-list"
              placeholder="Ketik nama barang (pilih dari saran jika sudah ada di DB)..."
              value={form.nama_barang}
              onChange={(e) => handleNamaChange(e.target.value)}
              className="mt-1 text-xs"
            />
            <datalist id="gudang-nama-barang-list">
              {existingItems.map((it) => (
                <option key={it.id} value={it.nama_barang}>
                  {it.kode_barang} • {it.merk || "-"}
                </option>
              ))}
            </datalist>
            {form.gudang_id ? (
              <p className="text-[10px] text-emerald-700 font-semibold mt-1">
                ✓ Terhubung ke katalog yang sudah ada — stok/No. BMN/Lot ini
                akan dikelompokkan di bawah nama barang tersebut.
              </p>
            ) : form.nama_barang.trim() ? (
              <p className="text-[10px] text-sky-700 font-medium mt-1">
                + Nama barang baru — akan dibuatkan kode katalog otomatis.
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-bold">
                Kategori Barang <span className="text-red-500">*</span>
              </Label>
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
            <div>
              <Label className="font-bold">Instalasi Peruntukan</Label>
              <Input
                list="gudang-instalasi-list"
                placeholder="Contoh: Patologi Klinik / Umum"
                value={form.instalasi}
                onChange={(e) =>
                  setForm({ ...form, instalasi: e.target.value })
                }
                className="mt-1 text-xs"
              />
              <datalist id="gudang-instalasi-list">
                {INSTALASI_SUGGESTIONS.map((ins) => (
                  <option key={ins} value={ins} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="font-bold">Merk</Label>
              <Input
                placeholder="Merck / Sensi"
                value={form.merk}
                onChange={(e) => setForm({ ...form, merk: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="font-bold">
                Satuan / Unit <span className="text-red-500">*</span>
              </Label>
              <Input
                required
                placeholder="Kit, Box, Botol"
                value={form.satuan}
                onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                className="mt-1 text-xs"
              />
            </div>
            <div>
              <Label className="font-bold">Suhu Simpan</Label>
              <Input
                list="gudang-suhu-list"
                placeholder="2°C - 8°C"
                value={form.suhu_simpan}
                onChange={(e) =>
                  setForm({ ...form, suhu_simpan: e.target.value })
                }
                className="mt-1 text-xs"
              />
              <datalist id="gudang-suhu-list">
                {SUHU_SIMPAN_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>

          {/* DATA BMN, SUMBER PEROLEHAN & LOT */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="font-bold">
                  No. Barang (No. BMN) <span className="text-red-500">*</span>
                </Label>
                <Input
                  required
                  placeholder="Contoh: 3.05.02.01.004"
                  value={form.no_bmn}
                  onChange={(e) => setForm({ ...form, no_bmn: e.target.value })}
                  className="mt-1 text-xs font-mono bg-white"
                />
              </div>
              <div>
                <Label className="font-bold">
                  Sumber Perolehan <span className="text-red-500">*</span>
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="font-bold">
                  Nomor Lot / Batch (Opsional)
                </Label>
                <Input
                  placeholder="Kosongkan jika Non-Lot"
                  value={form.no_lot}
                  onChange={(e) => setForm({ ...form, no_lot: e.target.value })}
                  className="mt-1 text-xs bg-white"
                />
              </div>
              <div>
                <Label className="font-bold">Tgl Kedaluwarsa (Opsional)</Label>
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

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="font-bold">
                  Jumlah Masuk <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={form.jumlah}
                  onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
                  className="mt-1 text-xs font-bold bg-white"
                />
              </div>
              <div>
                <Label className="font-bold">Supplier</Label>
                <Input
                  placeholder="PT. Enseval"
                  value={form.supplier}
                  onChange={(e) =>
                    setForm({ ...form, supplier: e.target.value })
                  }
                  className="mt-1 text-xs bg-white"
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
              {isSubmitting ? "Menyimpan..." : "Simpan Barang Masuk"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
