import React, { useState, useEffect } from "react";
import { User, Shield, KeyRound, Building2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function UserFormDialog({
  isOpen,
  onClose,
  initialData,
  isEditing,
  onSubmit,
  instalasiList,
}) {
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    username: "",
    fullname: "",
    password: "",
    role: "input",
    instalasi_id: "",
  });

  useEffect(() => {
    if (initialData && isOpen) setFormData(initialData);
    else if (!isOpen)
      setFormData({
        id: null,
        username: "",
        fullname: "",
        password: "",
        role: "input",
        instalasi_id: "",
      });
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    const success = await onSubmit(formData, isEditing);
    setSubmitLoading(false);
    if (success) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl text-gray-800">
            {isEditing ? "Edit User" : "Tambah User Baru"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 py-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <User size={16} className="text-[#07b8a3]" /> Username
            </label>
            <Input
              required
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className="focus-visible:ring-[#07b8a3]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <User size={16} className="text-[#07b8a3]" /> Nama Lengkap
            </label>
            <Input
              required
              value={formData.fullname}
              onChange={(e) =>
                setFormData({ ...formData, fullname: e.target.value })
              }
              className="focus-visible:ring-[#07b8a3]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <Shield size={16} className="text-[#07b8a3]" /> Role
            </label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger className="focus:ring-[#07b8a3] h-auto min-h-[40px] text-left [&>span]:whitespace-normal [&>span]:break-words">
                <SelectValue placeholder="Pilih Role" />
              </SelectTrigger>
              <SelectContent className="w-[var(--radix-select-trigger-width)] md:w-[380px] max-h-[300px]">
                <SelectItem value="input" className="whitespace-normal py-2">
                  Input (Pendaftaran)
                </SelectItem>
                <SelectItem value="kasir" className="whitespace-normal py-2">
                  Kasir (Pendaftaran)
                </SelectItem>
                <SelectItem value="sampler" className="whitespace-normal py-2">
                  Sampler (Pengambil Sampel)
                </SelectItem>
                <SelectItem value="lab" className="whitespace-normal py-2">
                  Lab (Petugas Lab / Analis & Verifikator)
                </SelectItem>
                <SelectItem
                  value="validator"
                  className="whitespace-normal py-2"
                >
                  Validator (Dokter / Penanggung Jawab)
                </SelectItem>
                <SelectItem
                  value="manajemen"
                  className="whitespace-normal py-2"
                >
                  Manajemen (Laporan View Only)
                </SelectItem>
                <SelectItem value="admin" className="whitespace-normal py-2">
                  Admin (Full Akses)
                </SelectItem>
                <SelectItem
                  value="kepala_labkesmas"
                  className="whitespace-normal py-2"
                >
                  Kepala Labkesmas (View Only)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {["lab", "verifikator"].includes(formData.role) && (
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
                <Building2 size={16} className="text-[#07b8a3]" /> Instalasi
              </label>
              <Select
                required
                value={formData.instalasi_id}
                onValueChange={(value) =>
                  setFormData({ ...formData, instalasi_id: value })
                }
              >
                <SelectTrigger className="focus:ring-[#07b8a3] h-auto min-h-[40px] text-left [&>span]:whitespace-normal [&>span]:break-words">
                  <SelectValue placeholder="-- Pilih Instalasi --" />
                </SelectTrigger>
                <SelectContent className="w-[var(--radix-select-trigger-width)] md:w-[380px] max-h-[300px]">
                  {instalasiList.map((inst) => (
                    <SelectItem
                      key={inst.id}
                      value={inst.id.toString()}
                      className="whitespace-normal py-2"
                    >
                      {/* Hanya menampilkan Nama Instalasi di UI */}
                      {inst.nama_instalasi}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <KeyRound size={16} className="text-[#07b8a3]" /> Password
            </label>
            <Input
              type="password"
              required={!isEditing}
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder={
                isEditing ? "Kosongkan jika tidak diubah" : "Minimal 6 karakter"
              }
              className="focus-visible:ring-[#07b8a3]"
            />
          </div>

          <DialogFooter className="pt-4 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-full flex-1"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitLoading}
              className="w-full flex-1 bg-[#07b8a3] hover:bg-[#058172] text-white font-bold shadow-md transition-colors"
            >
              {submitLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Simpan Perubahan" : "Buat User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
