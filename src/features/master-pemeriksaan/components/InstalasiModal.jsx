import React from "react";
import {
  Building2,
  X,
  Plus,
  Edit2,
  Trash2,
  Save,
  Loader2,
  Database,
} from "lucide-react";

// Komponen Shadcn UI
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function InstalasiModal({
  isOpen,
  onClose,
  instalasiList,
  instalasiForm,
  setInstalasiForm,
  isEditingInstalasi,
  setIsEditingInstalasi,
  onSubmit,
  loading,
  onEdit,
  onDelete,
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-5xl p-0 overflow-hidden bg-white border-0 shadow-2xl rounded-3xl max-h-[90vh] flex flex-col">
        {/* HEADER */}
        <DialogHeader className="px-6 py-5 border-b border-gray-100 bg-white sticky top-0 z-10 flex flex-row justify-between items-center">
          <DialogTitle className="font-extrabold text-xl text-gray-800 flex items-center gap-3">
            <div className="p-2 bg-[#07b8a3]/10 text-[#07b8a3] rounded-xl">
              <Building2 size={20} />
            </div>
            Manajemen Instalasi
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
        <div className="flex flex-col lg:flex-row overflow-hidden bg-gray-50/50 flex-1 h-[600px]">
          {/* KOLOM KIRI (FORM) */}
          <div className="w-full lg:w-1/3 p-6 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col">
            <h4 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
              {isEditingInstalasi ? (
                <Edit2 size={16} className="text-yellow-600" />
              ) : (
                <Plus size={16} className="text-[#07b8a3]" />
              )}
              {isEditingInstalasi ? "Edit Instalasi" : "Tambah Instalasi"}
            </h4>

            <form
              onSubmit={onSubmit}
              className="space-y-5 flex-1 flex flex-col"
            >
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 block">
                  Kode Menu / Dropdown <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  required
                  placeholder="Cth: 1 IMB"
                  className="h-11 bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3] rounded-xl"
                  value={instalasiForm.kode_instalasi}
                  onChange={(e) =>
                    setInstalasiForm({
                      ...instalasiForm,
                      kode_instalasi: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 block">
                  Nama Lengkap Instalasi <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  required
                  placeholder="Cth: Instalasi Mikrobiologi..."
                  className="h-11 bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3] rounded-xl"
                  value={instalasiForm.nama_instalasi}
                  onChange={(e) =>
                    setInstalasiForm({
                      ...instalasiForm,
                      nama_instalasi: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 block">
                  Kode Sampel Fisik <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  required
                  placeholder="Cth: IMB"
                  className="h-11 bg-gray-50 hover:bg-white focus-visible:ring-[#07b8a3] rounded-xl font-mono font-bold text-[#058172] uppercase"
                  value={instalasiForm.kode_sampel}
                  onChange={(e) =>
                    setInstalasiForm({
                      ...instalasiForm,
                      kode_sampel: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="pt-4 mt-auto">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#07b8a3] hover:bg-[#058172] text-white h-12 rounded-xl font-extrabold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  Simpan Instalasi
                </Button>
                {isEditingInstalasi && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setInstalasiForm({
                        id: null,
                        kode_instalasi: "",
                        nama_instalasi: "",
                        kode_sampel: "",
                      });
                      setIsEditingInstalasi(false);
                    }}
                    className="w-full mt-3 border-gray-300 text-gray-600 h-11 rounded-xl font-bold hover:bg-gray-50"
                  >
                    Batal Edit
                  </Button>
                )}
              </div>
            </form>
          </div>

          {/* KOLOM KANAN (TABEL) */}
          <div className="w-full lg:w-2/3 p-6 flex flex-col h-full bg-gray-50/50">
            <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Database size={16} className="text-gray-500" /> Daftar Instalasi
              Aktif
            </h4>
            <div className="bg-white border border-gray-200 rounded-xl flex-1 overflow-hidden flex flex-col shadow-sm">
              <div className="overflow-y-auto custom-scrollbar flex-1 relative">
                <Table>
                  <TableHeader className="bg-gray-50 sticky top-0 z-10 border-b border-gray-200">
                    <TableRow>
                      <TableHead className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase h-auto">
                        Kode/Dropdown
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase h-auto">
                        Nama Instalasi
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase text-center h-auto">
                        Kode Tabung
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase text-center w-24 h-auto">
                        Aksi
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {instalasiList.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="text-center py-12 text-gray-400 font-medium h-32"
                        >
                          Belum ada instalasi terdaftar
                        </TableCell>
                      </TableRow>
                    ) : (
                      instalasiList.map((inst) => (
                        <TableRow
                          key={inst.id}
                          className="hover:bg-[#07b8a3]/5"
                        >
                          <TableCell className="px-4 py-3 font-medium text-gray-700 whitespace-nowrap">
                            {inst.kode_instalasi}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-gray-600 leading-tight min-w-[200px]">
                            {inst.nama_instalasi}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-center">
                            <Badge
                              variant="outline"
                              className="bg-[#07b8a3]/10 text-[#07b8a3] font-mono font-bold border-[#07b8a3]/20 rounded"
                            >
                              {inst.kode_sampel}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onEdit(inst)}
                                className="h-8 w-8 text-yellow-600 hover:bg-yellow-50 hover:text-yellow-700 rounded-lg"
                                title="Edit"
                              >
                                <Edit2 size={14} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  onDelete(inst.id, inst.nama_instalasi)
                                }
                                className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg"
                                title="Hapus"
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
