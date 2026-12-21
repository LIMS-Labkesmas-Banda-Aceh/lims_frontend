import React from "react";
import {
  Plus,
  Edit2,
  Save,
  Loader2,
  Tag,
  Beaker,
  Scale,
  FileText,
  Package,
  Activity,
  ClipboardList,
  Building2,
  Trash2,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import ReferenceValueBuilder from "./ReferenceValueBuilder";

export default function PemeriksaanModal({
  isOpen,
  onClose,
  isEditing,
  formData,
  setFormData,
  instalasiList,
  categoriesList,
  parameters,
  addParameter,
  updateParameter,
  removeParameter,
  onSubmit,
  submitLoading,
}) {
  const handlePriceChange = (e) =>
    setFormData({ ...formData, harga: e.target.value.replaceAll(/\D/g, "") });

  const getFormattedPrice = (price) =>
    !price && price !== 0 ? "" : new Intl.NumberFormat("id-ID").format(price);

  const isPaket = formData.tipe === "paket";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[780px] p-0 overflow-hidden bg-slate-50 border border-slate-200 shadow-xl rounded-2xl max-h-[90vh] flex flex-col gap-0">
        {/* HEADER */}
        <DialogHeader className="px-5 py-4 border-b border-slate-200 bg-white sticky top-0 z-10">
          <DialogTitle className="text-base font-extrabold text-slate-800 flex items-center gap-2.5">
            <div
              className={`p-1.5 rounded-lg ${
                isPaket
                  ? "bg-purple-50 text-purple-600"
                  : "bg-[#07b8a3]/10 text-[#07b8a3]"
              }`}
            >
              {isEditing ? <Edit2 size={17} /> : <Plus size={17} />}
            </div>
            <div>
              <span>
                {isEditing
                  ? "Edit Data Pemeriksaan"
                  : "Tambah Pemeriksaan Baru"}
              </span>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                Lengkapi informasi tarif, instalasi, satuan, dan nilai rujukan
                pemeriksaan.
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* BODY */}
        <div className="overflow-y-auto p-5 custom-scrollbar flex-1">
          <form id="masterForm" onSubmit={onSubmit} className="space-y-4">
            {/* TIPE PEMERIKSAAN (Segmented Card Toggle) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, tipe: "tunggal" })}
                className={`text-left rounded-xl p-3 border transition-all flex items-center gap-3 ${
                  !isPaket
                    ? "bg-white border-[#07b8a3] ring-1 ring-[#07b8a3]/30 shadow-sm"
                    : "bg-slate-100/70 border-slate-200 hover:bg-white"
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    !isPaket
                      ? "bg-[#07b8a3] text-white"
                      : "bg-white text-slate-400 border border-slate-200"
                  }`}
                >
                  <FileText size={16} />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold ${
                      !isPaket ? "text-slate-800" : "text-slate-500"
                    }`}
                  >
                    Pemeriksaan Tunggal
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Satu jenis parameter hasil uji
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, tipe: "paket" })}
                className={`text-left rounded-xl p-3 border transition-all flex items-center gap-3 ${
                  isPaket
                    ? "bg-white border-purple-500 ring-1 ring-purple-500/30 shadow-sm"
                    : "bg-slate-100/70 border-slate-200 hover:bg-white"
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    isPaket
                      ? "bg-purple-600 text-white"
                      : "bg-white text-slate-400 border border-slate-200"
                  }`}
                >
                  <Package size={16} />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold ${
                      isPaket ? "text-slate-800" : "text-slate-500"
                    }`}
                  >
                    Paket Pemeriksaan
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Terdiri dari multi-parameter
                  </p>
                </div>
              </button>
            </div>

            {/* INFORMASI UTAMA */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Building2 size={13} className="text-[#07b8a3]" /> Instalasi
                    Tujuan *
                  </Label>
                  <select
                    className="flex h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#07b8a3] transition-colors cursor-pointer"
                    value={formData.instalasi_id}
                    onChange={(e) =>
                      setFormData({ ...formData, instalasi_id: e.target.value })
                    }
                    required
                  >
                    <option value="" disabled>
                      -- Pilih Instalasi --
                    </option>
                    {instalasiList.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.kode_sampel} - {inst.nama_instalasi}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Tag size={13} className="text-[#07b8a3]" /> Kategori
                    Kelompok *
                  </Label>
                  <Input
                    type="text"
                    required
                    list="kategori-list"
                    className="h-9 text-xs bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                    value={formData.kategori}
                    onChange={(e) =>
                      setFormData({ ...formData, kategori: e.target.value })
                    }
                    placeholder="Cth: IMUNOLOGI"
                  />
                  <datalist id="kategori-list">
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Beaker size={13} className="text-[#07b8a3]" /> Nama / Judul
                    Pemeriksaan *
                  </Label>
                  <Input
                    type="text"
                    required
                    className="h-9 text-xs font-bold text-slate-800 bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                    value={formData.nama_pemeriksaan}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nama_pemeriksaan: e.target.value,
                      })
                    }
                    placeholder={
                      isPaket ? "Cth: Paket MCU Dasar" : "Cth: Trigliserida"
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Harga / Tarif *
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      Rp
                    </span>
                    <Input
                      type="text"
                      inputMode="numeric"
                      required
                      className="h-9 pl-9 text-xs font-mono font-bold text-[#058172] bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                      value={getFormattedPrice(formData.harga)}
                      onChange={handlePriceChange}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* KONTEN BERDASARKAN TIPE */}
            {!isPaket ? (
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Scale size={13} className="text-[#07b8a3]" /> Satuan Ukur
                    </Label>
                    <Input
                      type="text"
                      className="h-9 text-xs bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                      value={formData.satuan}
                      onChange={(e) =>
                        setFormData({ ...formData, satuan: e.target.value })
                      }
                      placeholder="Cth: mg/dL, /uL"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <ClipboardList size={13} className="text-[#07b8a3]" />{" "}
                      Metode Uji
                    </Label>
                    <Input
                      type="text"
                      className="h-9 text-xs bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                      value={formData.metode}
                      onChange={(e) =>
                        setFormData({ ...formData, metode: e.target.value })
                      }
                      placeholder="Cth: Hexokinase, Strip Test"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Activity size={13} className="text-[#07b8a3]" /> Pengaturan
                    Nilai Rujukan / Normal
                  </Label>
                  <ReferenceValueBuilder
                    value={formData.nilai_rujukan}
                    onChange={(val) =>
                      setFormData({ ...formData, nilai_rujukan: val })
                    }
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <FileText size={13} className="text-[#07b8a3]" /> Deskripsi
                    Teks Rujukan (Cetak PDF)
                  </Label>
                  <Input
                    type="text"
                    className="h-9 text-xs bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                    value={formData.deskripsi_rujukan}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        deskripsi_rujukan: e.target.value,
                      })
                    }
                    placeholder="Cth: < 200 mg/dL atau 6.5 - 8.5"
                  />
                  <p className="text-[10.5px] text-slate-400">
                    Teks ini akan dicetak langsung pada kolom Nilai Rujukan di
                    LHU pasien.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white p-4 rounded-xl border border-purple-200 shadow-sm space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-xs font-extrabold text-purple-900 flex items-center gap-1.5 uppercase tracking-wide">
                      <Package size={14} className="text-purple-600" />{" "}
                      Parameter Dalam Paket ({parameters.length})
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Atur satuan, metode, dan nilai rujukan untuk tiap
                      parameter.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addParameter}
                    className="bg-purple-600 hover:bg-purple-700 text-white h-8 px-3 text-xs font-bold"
                  >
                    <Plus size={14} className="mr-1" /> Tambah Parameter
                  </Button>
                </div>

                {parameters.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/70">
                    <Package
                      size={28}
                      className="mx-auto text-slate-300 mb-1.5"
                    />
                    <p className="text-xs font-medium">
                      Belum ada parameter yang ditambahkan.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
                    {parameters.map((param, index) => (
                      <div
                        key={index}
                        className="p-3.5 bg-slate-50/70 rounded-lg border border-slate-200 space-y-3 hover:border-purple-300 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="h-6 w-6 rounded bg-purple-100 text-purple-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          <Input
                            type="text"
                            placeholder="Nama Parameter *"
                            className="h-8 text-xs font-bold text-slate-800 bg-white focus-visible:ring-purple-400"
                            value={param.parameter_name}
                            onChange={(e) =>
                              updateParameter(
                                index,
                                "parameter_name",
                                e.target.value,
                              )
                            }
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeParameter(index)}
                            className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                            title="Hapus Parameter"
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <Input
                            type="text"
                            placeholder="Satuan (Opsional)"
                            className="h-8 text-xs bg-white focus-visible:ring-purple-400"
                            value={param.satuan}
                            onChange={(e) =>
                              updateParameter(index, "satuan", e.target.value)
                            }
                          />
                          <Input
                            type="text"
                            placeholder="Metode (Opsional)"
                            className="h-8 text-xs bg-white focus-visible:ring-purple-400"
                            value={param.metode}
                            onChange={(e) =>
                              updateParameter(index, "metode", e.target.value)
                            }
                          />
                        </div>

                        <div className="bg-white rounded-lg p-3 border border-slate-200 space-y-1.5">
                          <Label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                            <Activity size={12} className="text-purple-500" />{" "}
                            Nilai Rujukan Logika
                          </Label>
                          <ReferenceValueBuilder
                            value={param.nilai_rujukan}
                            onChange={(val) =>
                              updateParameter(index, "nilai_rujukan", val)
                            }
                          />
                        </div>

                        <Input
                          type="text"
                          placeholder="Deskripsi Rujukan Cetak PDF (Cth: < 200 mg/dL)"
                          className="h-8 text-xs bg-white focus-visible:ring-purple-400"
                          value={param.deskripsi_rujukan || ""}
                          onChange={(e) =>
                            updateParameter(
                              index,
                              "deskripsi_rujukan",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* FOOTER */}
        {/* FOOTER */}
        {/* FOOTER */}
        <DialogFooter className="m-0 px-6 py-4 border-t border-slate-200 bg-white flex-row items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-9 px-4 text-xs font-bold text-slate-600"
          >
            Batal
          </Button>
          <Button
            type="submit"
            form="masterForm"
            disabled={submitLoading}
            className={`h-9 px-5 text-xs font-bold text-white ${
              isPaket
                ? "bg-purple-600 hover:bg-purple-700"
                : "bg-[#07b8a3] hover:bg-[#058172]"
            }`}
          >
            {submitLoading ? (
              <Loader2 className="animate-spin mr-1.5" size={14} />
            ) : (
              <Save size={14} className="mr-1.5" />
            )}
            Simpan Data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
