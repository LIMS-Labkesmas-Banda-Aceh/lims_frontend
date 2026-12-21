import React, { useState, useEffect, useMemo } from "react";
import api from "@/api/axios";
import {
  PackageMinus,
  CheckCircle2,
  Search,
  Building2,
  User,
  Layers,
  AlertCircle,
  Loader2,
  RefreshCw,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { INSTALASI_SUGGESTIONS } from "@/features/gudang/utils/gudangConstants";

const formatDateID = (date) => {
  if (!date) return "Non-Exp";
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function PublicAmbilBarang() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [receipt, setReceipt] = useState(null);

  const [searchBarang, setSearchBarang] = useState("");
  const [form, setForm] = useState({
    gudang_id: "",
    lot_id: "",
    jumlah: "",
    nama_pengambil: "",
    bagian_instalasi: "",
    catatan: "",
  });

  const fetchPublicItems = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await api.get("/gudang/public/items");
      if (res.data.success) {
        setItems(res.data.data || []);
      }
    } catch (err) {
      setErrorMsg(
        "Gagal terhubung ke server gudang. Periksa koneksi internet.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicItems();
  }, []);

  const filteredItems = useMemo(() => {
    if (!searchBarang.trim()) return items;
    const q = searchBarang.toLowerCase();
    return items.filter(
      (i) =>
        i.nama_barang?.toLowerCase().includes(q) ||
        i.kode_barang?.toLowerCase().includes(q) ||
        i.merk?.toLowerCase().includes(q),
    );
  }, [items, searchBarang]);

  const selectedItem = useMemo(
    () => items.find((i) => String(i.id) === String(form.gudang_id)),
    [items, form.gudang_id],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.gudang_id) {
      setErrorMsg("Silakan pilih barang yang akan diambil.");
      return;
    }

    const qty = Number(form.jumlah);
    if (!qty || qty <= 0) {
      setErrorMsg("Jumlah pengambilan harus lebih dari 0.");
      return;
    }

    if (selectedItem && qty > Number(selectedItem.stok_saat_ini)) {
      setErrorMsg(
        `Stok tidak mencukupi. Tersedia: ${selectedItem.stok_saat_ini} ${selectedItem.satuan}`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/gudang/public/withdraw", {
        gudang_id: Number(form.gudang_id),
        lot_id: form.lot_id ? Number(form.lot_id) : null,
        jumlah: qty,
        nama_pengambil: form.nama_pengambil.trim(),
        bagian_instalasi: form.bagian_instalasi.trim(),
        catatan: form.catatan.trim(),
      });

      if (res.data.success) {
        setReceipt({
          waktu: new Date().toLocaleString("id-ID", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
          nama_barang: selectedItem?.nama_barang,
          satuan: selectedItem?.satuan,
          jumlah: qty,
          nama_pengambil: form.nama_pengambil.trim(),
          bagian_instalasi: form.bagian_instalasi.trim(),
          catatan: form.catatan.trim(),
        });
        fetchPublicItems();
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || "Gagal mencatat pengambilan barang.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAmbilLagi = () => {
    setReceipt(null);
    setErrorMsg("");
    setForm((prev) => ({
      ...prev,
      gudang_id: "",
      lot_id: "",
      jumlah: "",
      catatan: "",
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <Card className="w-full max-w-md border-slate-200 shadow-xl rounded-2xl overflow-hidden bg-white p-0 gap-0">
        <CardHeader className="bg-[#07b8a3] text-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/20 rounded-xl">
                <PackageMinus size={22} className="text-white" />
              </div>
              <div>
                <CardTitle className="text-base font-extrabold">
                  Form Pengambilan Barang Gudang
                </CardTitle>
                <p className="text-xs text-teal-50 mt-0.5">
                  BMN • BLKM Banda Aceh
                </p>
              </div>
            </div>
            <Badge className="bg-white/20 hover:bg-white/20 text-white border-none text-[10px]">
              QR Mandiri
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-8 h-8 text-[#07b8a3] animate-spin" />
              <p className="text-xs font-medium">
                Memuat daftar stok gudang...
              </p>
            </div>
          ) : receipt ? (
            <div className="py-3 space-y-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-lg font-extrabold text-slate-800">
                  Pengambilan Berhasil Dicatat
                </h3>
                <p className="text-xs text-slate-500">
                  Stok gudang BMN otomatis berkurang.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Waktu</span>
                  <span className="font-bold text-slate-800">
                    {receipt.waktu}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pengambil</span>
                  <span className="font-bold text-slate-800">
                    {receipt.nama_pengambil}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bagian / Instalasi</span>
                  <span className="font-bold text-slate-800">
                    {receipt.bagian_instalasi}
                  </span>
                </div>
                <div className="border-t border-dashed border-slate-200 pt-2 flex justify-between">
                  <span className="text-slate-500">Barang</span>
                  <span className="font-extrabold text-[#07b8a3]">
                    {receipt.nama_barang} ({receipt.jumlah} {receipt.satuan})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Keperluan</span>
                  <span className="font-medium text-slate-700 text-right max-w-[60%]">
                    {receipt.catatan}
                  </span>
                </div>
              </div>

              <Button
                onClick={handleAmbilLagi}
                className="w-full h-10 bg-[#07b8a3] hover:bg-[#058172] text-white font-bold text-xs"
              >
                <RefreshCw size={14} className="mr-1.5" /> Ambil Barang Lainnya
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* PILIH BARANG */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold flex items-center gap-1.5">
                  <Layers size={14} className="text-[#07b8a3]" /> Pilih Barang /
                  Reagen / BMHP *
                </Label>
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    placeholder="Filter nama atau kode barang..."
                    value={searchBarang}
                    onChange={(e) => setSearchBarang(e.target.value)}
                    className="pl-8 h-9 text-xs bg-slate-50"
                  />
                </div>
                <select
                  required
                  value={form.gudang_id}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      gudang_id: e.target.value,
                      lot_id: "",
                    })
                  }
                  className="w-full h-10 rounded-md border border-slate-200 px-3 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#07b8a3]"
                >
                  <option value="">-- Pilih Barang Tersedia --</option>
                  {filteredItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama_barang} ({item.merk || "Umum"}) — Sisa:{" "}
                      {item.stok_saat_ini} {item.satuan}
                    </option>
                  ))}
                </select>
              </div>

              {/* NAMA PENGAMBIL */}
              <div>
                <Label className="text-xs font-bold flex items-center gap-1.5">
                  <User size={14} className="text-[#07b8a3]" /> Nama Pegawai
                  yang Mengambil *
                </Label>
                <Input
                  required
                  placeholder="Masukkan nama lengkap pegawai..."
                  value={form.nama_pengambil}
                  onChange={(e) =>
                    setForm({ ...form, nama_pengambil: e.target.value })
                  }
                  className="mt-1 text-xs h-10"
                />
              </div>

              {/* BAGIAN / INSTALASI */}
              <div>
                <Label className="text-xs font-bold flex items-center gap-1.5">
                  <Building2 size={14} className="text-[#07b8a3]" /> Bagian /
                  Instalasi / Tim Kerja *
                </Label>
                <Input
                  required
                  list="public-bagian-list"
                  placeholder="Pilih atau ketik bagian/instalasi..."
                  value={form.bagian_instalasi}
                  onChange={(e) =>
                    setForm({ ...form, bagian_instalasi: e.target.value })
                  }
                  className="mt-1 text-xs h-10"
                />
                <datalist id="public-bagian-list">
                  {INSTALASI_SUGGESTIONS.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </div>

              {/* LOT / NO. BMN & JUMLAH */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-bold">
                    Pilih No. BMN / Lot
                  </Label>
                  <select
                    value={form.lot_id}
                    onChange={(e) =>
                      setForm({ ...form, lot_id: e.target.value })
                    }
                    className="w-full h-10 mt-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold bg-white"
                  >
                    <option value="">Otomatis (FEFO / Exp Terdekat)</option>
                    {selectedItem?.lots?.map((l) => (
                      <option key={l.id} value={l.id}>
                        BMN: {l.no_bmn} |{" "}
                        {l.no_lot && l.no_lot !== "NON-LOT"
                          ? `Lot ${l.no_lot}`
                          : "Non-Lot"}{" "}
                        (Exp: {formatDateID(l.tgl_kedaluwarsa)} • Sisa:{" "}
                        {l.stok_lot})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="text-xs font-bold">
                    Jumlah Diambil{" "}
                    {selectedItem ? `(${selectedItem.satuan})` : ""} *
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={selectedItem?.stok_saat_ini}
                    required
                    placeholder="0"
                    value={form.jumlah}
                    onChange={(e) =>
                      setForm({ ...form, jumlah: e.target.value })
                    }
                    className="mt-1 text-xs h-10 font-bold"
                  />
                </div>
              </div>

              {/* KETERANGAN */}
              <div>
                <Label className="text-xs font-bold flex items-center gap-1.5">
                  <FileText size={14} className="text-[#07b8a3]" /> Keterangan /
                  Keperluan Pengambilan *
                </Label>
                <textarea
                  required
                  rows={2}
                  placeholder="Contoh: Kebutuhan pemeriksaan rutin lab mikrobiologi..."
                  value={form.catatan}
                  onChange={(e) =>
                    setForm({ ...form, catatan: e.target.value })
                  }
                  className="w-full mt-1 rounded-md border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07b8a3]"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#07b8a3] hover:bg-[#058172] text-white font-bold text-xs shadow-md"
              >
                {submitting ? "Memproses..." : "Catat Pengambilan Barang"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
