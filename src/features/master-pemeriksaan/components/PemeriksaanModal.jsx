import React from "react";
import {
  X,
  Plus,
  Edit2,
  Save,
  Loader2,
  Tag,
  Beaker,
  DollarSign,
  Scale,
  FileText,
  Package,
  Activity,
  ClipboardList,
  Building2,
  Trash2,
} from "lucide-react";

// Import komponen Shadcn UI
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[850px] p-0 overflow-hidden bg-gray-50 border-0 shadow-2xl rounded-3xl max-h-[90vh] flex flex-col">
        {/* HEADER */}
        <DialogHeader className="px-6 py-5 border-b border-gray-100 bg-white sticky top-0 z-10 flex flex-row justify-between items-center">
          <DialogTitle className="font-extrabold text-xl text-gray-800 flex items-center gap-3">
            <div className="p-2 bg-[#07b8a3]/10 text-[#07b8a3] rounded-xl">
              {isEditing ? <Edit2 size={20} /> : <Plus size={20} />}
            </div>
            {isEditing ? "Edit Data Pemeriksaan" : "Tambah Pemeriksaan Baru"}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-full h-9 w-9"
          >
            <X size={20} strokeWidth={2.5} />
          </Button>
        </DialogHeader>

        {/* BODY */}
        <div className="overflow-y-auto p-6 md:p-8 custom-scrollbar">
          <form id="masterForm" onSubmit={onSubmit} className="space-y-8">
            {/* TIPE PEMERIKSAAN TOGGLE */}
            <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-2">
              <div
                onClick={() => setFormData({ ...formData, tipe: "tunggal" })}
                className={`cursor-pointer rounded-xl p-4 flex items-center gap-4 transition-all flex-1 ${
                  formData.tipe === "tunggal"
                    ? "bg-[#07b8a3]/5 border-[#07b8a3] ring-2 ring-[#07b8a3]/20"
                    : "hover:bg-gray-50 border border-transparent"
                }`}
              >
                <div
                  className={`p-3 rounded-full transition-colors ${
                    formData.tipe === "tunggal"
                      ? "bg-[#07b8a3] text-white shadow-md"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  <FileText size={24} />
                </div>
                <div>
                  <p
                    className={`font-bold text-base transition-colors ${
                      formData.tipe === "tunggal"
                        ? "text-[#058172]"
                        : "text-gray-600"
                    }`}
                  >
                    Pemeriksaan Tunggal
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Satu jenis parameter hasil uji
                  </p>
                </div>
              </div>
              <div className="hidden sm:block w-px bg-gray-100 my-2"></div>
              <div
                onClick={() => setFormData({ ...formData, tipe: "paket" })}
                className={`cursor-pointer rounded-xl p-4 flex items-center gap-4 transition-all flex-1 ${
                  formData.tipe === "paket"
                    ? "bg-purple-50 border-purple-500 ring-2 ring-purple-500/20"
                    : "hover:bg-gray-50 border border-transparent"
                }`}
              >
                <div
                  className={`p-3 rounded-full transition-colors ${
                    formData.tipe === "paket"
                      ? "bg-purple-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  <Package size={24} />
                </div>
                <div>
                  <p
                    className={`font-bold text-base transition-colors ${
                      formData.tipe === "paket"
                        ? "text-purple-900"
                        : "text-gray-600"
                    }`}
                  >
                    Paket Pemeriksaan
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Terdiri dari multi-parameter
                  </p>
                </div>
              </div>
            </div>

            {/* INSTALASI & KATEGORI */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Building2 size={16} className="text-[#07b8a3]" /> Instalasi
                  Tujuan
                </label>
                {/* Menggunakan elemen select standar karena perlu custom logic & mapping option yang kompleks, namun distyle seperti Shadcn Input */}
                <select
                  className="flex h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700 font-medium hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#07b8a3] focus:border-transparent transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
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
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Tag size={16} className="text-[#07b8a3]" /> Kategori Kelompok
                </label>
                <Input
                  type="text"
                  required
                  list="kategori-list"
                  className="h-11 rounded-xl bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3]"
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

            {/* NAMA & HARGA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Beaker size={16} className="text-[#07b8a3]" /> Nama / Judul
                  Pemeriksaan
                </label>
                <Input
                  type="text"
                  required
                  className="h-11 rounded-xl bg-gray-50 hover:bg-white font-bold text-gray-900 focus-visible:ring-[#07b8a3]"
                  value={formData.nama_pemeriksaan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      nama_pemeriksaan: e.target.value,
                    })
                  }
                  placeholder={
                    formData.tipe === "paket"
                      ? "Cth: Paket MCU Dasar"
                      : "Cth: Trigliserida"
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <DollarSign size={16} className="text-[#07b8a3]" /> Harga /
                  Tarif (Rp)
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  required
                  className="h-11 rounded-xl bg-gray-50 hover:bg-white font-mono font-bold text-[#058172] focus-visible:ring-[#07b8a3]"
                  value={getFormattedPrice(formData.harga)}
                  onChange={handlePriceChange}
                  placeholder="0"
                />
              </div>
            </div>

            {/* KONTEN BERDASARKAN TIPE */}
            {formData.tipe === "tunggal" ? (
              <div className="animate-fade-in space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Scale size={16} className="text-[#07b8a3]" /> Satuan
                        Ukur
                      </label>
                      <Input
                        type="text"
                        className="h-11 rounded-xl bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                        value={formData.satuan}
                        onChange={(e) =>
                          setFormData({ ...formData, satuan: e.target.value })
                        }
                        placeholder="Cth: mg/dL, /uL"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <ClipboardList size={16} className="text-[#07b8a3]" />{" "}
                        Metode Uji
                      </label>
                      <Input
                        type="text"
                        className="h-11 rounded-xl bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                        value={formData.metode}
                        onChange={(e) =>
                          setFormData({ ...formData, metode: e.target.value })
                        }
                        placeholder="Cth: Hexokinase, Strip Test"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Activity size={16} className="text-[#07b8a3]" />{" "}
                      Pengaturan Nilai Rujukan / Normal
                    </label>
                    <ReferenceValueBuilder
                      value={formData.nilai_rujukan}
                      onChange={(val) =>
                        setFormData({ ...formData, nilai_rujukan: val })
                      }
                    />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <FileText size={16} className="text-[#07b8a3]" /> Deskripsi
                    Teks Rujukan
                  </label>
                  <Input
                    type="text"
                    className="h-11 rounded-xl bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                    value={formData.deskripsi_rujukan}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        deskripsi_rujukan: e.target.value,
                      })
                    }
                    placeholder="Cth: < 200 mg/dL atau 6.5 - 8.5"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">
                    Teks ini akan langsung dicetak pada kolom Nilai Rujukan di
                    LHU pasien (Untuk Cetak PDF).
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in bg-white p-6 rounded-2xl border border-purple-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-purple-500"></div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-2 pl-4">
                  <div>
                    <label className="text-base font-extrabold text-purple-900 flex items-center gap-2 mb-1">
                      <Package size={18} className="text-purple-600" />{" "}
                      Parameter Dalam Paket
                    </label>
                    <p className="text-xs text-gray-500 font-medium">
                      Atur satuan, nilai rujukan, dan deskripsi untuk
                      masing-masing parameter.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={addParameter}
                    className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white h-10 px-4 rounded-xl font-bold shadow-md shadow-purple-200"
                  >
                    <Plus size={16} className="mr-2" /> Tambah Parameter
                  </Button>
                </div>

                {parameters.length === 0 ? (
                  <div className="text-center py-10 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50 flex flex-col items-center justify-center gap-3">
                    <Package size={40} className="text-gray-300" />
                    <p className="text-sm font-medium">
                      Belum ada parameter yang ditambahkan.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[450px] overflow-y-auto custom-scrollbar pr-2 pl-4 pb-2">
                    {parameters.map((param, index) => (
                      <div
                        key={index}
                        className="flex flex-col p-5 bg-white rounded-xl border border-gray-200 shadow-sm relative group hover:border-purple-300 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-4 gap-4">
                          <div className="flex items-center gap-3 w-full">
                            <span className="bg-purple-100 text-purple-800 font-black text-xs px-2 py-1 rounded border border-purple-200">
                              {index + 1}
                            </span>
                            <Input
                              type="text"
                              placeholder="Nama Parameter (Wajib diisi)"
                              className="w-full text-base border-0 border-b border-gray-200 rounded-none focus-visible:ring-0 focus-visible:border-purple-500 px-0 font-bold text-gray-800 bg-transparent"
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
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeParameter(index)}
                            className="text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                            title="Hapus"
                          >
                            <Trash2 size={18} />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                              <Scale size={14} />
                            </span>
                            <Input
                              type="text"
                              placeholder="Satuan (Opsional)"
                              className="pl-9 h-11 bg-gray-50 focus-visible:ring-purple-400"
                              value={param.satuan}
                              onChange={(e) =>
                                updateParameter(index, "satuan", e.target.value)
                              }
                            />
                          </div>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                              <ClipboardList size={14} />
                            </span>
                            <Input
                              type="text"
                              placeholder="Metode (Opsional)"
                              className="pl-9 h-11 bg-gray-50 focus-visible:ring-purple-400"
                              value={param.metode}
                              onChange={(e) =>
                                updateParameter(index, "metode", e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-100">
                          <label className="text-xs font-bold text-gray-600 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
                            <Activity size={14} className="text-purple-500" />{" "}
                            Nilai Rujukan Logika:
                          </label>
                          <ReferenceValueBuilder
                            value={param.nilai_rujukan}
                            onChange={(val) =>
                              updateParameter(index, "nilai_rujukan", val)
                            }
                          />
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <label className="text-xs font-bold text-gray-700 mb-2 block flex items-center gap-1.5">
                            <FileText size={14} className="text-purple-500" />{" "}
                            Deskripsi Rujukan (Cetak PDF)
                          </label>
                          <Input
                            type="text"
                            placeholder="Cth: < 200 mg/dL atau Negatif"
                            className="h-10 bg-gray-50 focus-visible:ring-purple-400 font-medium"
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>
        </div>

        {/* FOOTER */}
        <DialogFooter className="p-6 border-t border-gray-100 bg-white sm:justify-end gap-3 rounded-b-3xl">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto px-6 h-12 rounded-xl text-gray-600 font-bold hover:bg-gray-100"
          >
            Batal
          </Button>
          <Button
            type="submit"
            form="masterForm"
            disabled={submitLoading}
            className={`w-full sm:w-auto px-8 h-12 rounded-xl text-white font-extrabold shadow-lg transition-transform hover:-translate-y-0.5 ${
              formData.tipe === "paket"
                ? "bg-purple-600 hover:bg-purple-700 shadow-purple-600/30"
                : "bg-[#07b8a3] hover:bg-[#058172] shadow-cyan-600/30"
            }`}
          >
            {submitLoading ? (
              <Loader2 className="animate-spin mr-2" size={18} />
            ) : (
              <Save size={18} className="mr-2" />
            )}
            Simpan Data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
