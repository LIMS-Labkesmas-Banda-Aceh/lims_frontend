import React, { useState, useEffect } from "react";
import {
  User,
  Shield,
  KeyRound,
  Building2,
  Loader2,
  Check,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AVAILABLE_ROLES = [
  { id: "input", label: "Input (Pendaftaran)" },
  { id: "kasir", label: "Kasir (Pembayaran)" },
  { id: "sampler", label: "Sampler (Sempel)" },
  { id: "lab", label: "Lab (Analis)" },
  { id: "validator", label: "Validator (Dokter)" },
  { id: "manajemen", label: "Manajemen" },
  { id: "admin", label: "Admin (Full Akses)" },
  { id: "kepala_labkesmas", label: "Kepala Lab" },
];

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
    roles: ["input"],
    instalasi_id: "",
  });

  useEffect(() => {
    if (initialData && isOpen) {
      const rolesArray =
        Array.isArray(initialData.roles) && initialData.roles.length > 0
          ? initialData.roles
          : initialData.role
            ? [initialData.role]
            : ["input"];

      setFormData({
        ...initialData,
        roles: rolesArray,
        instalasi_id: initialData.instalasi_id
          ? initialData.instalasi_id.toString()
          : "",
      });
    } else if (!isOpen) {
      setFormData({
        id: null,
        username: "",
        fullname: "",
        password: "",
        roles: ["input"],
        instalasi_id: "",
      });
    }
  }, [initialData, isOpen]);

  const toggleRole = (roleId) => {
    setFormData((prev) => {
      const currentRoles = prev.roles || [];
      if (currentRoles.includes(roleId)) {
        if (currentRoles.length === 1) return prev;
        return { ...prev, roles: currentRoles.filter((r) => r !== roleId) };
      } else {
        return { ...prev, roles: [...currentRoles, roleId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    const success = await onSubmit(formData, isEditing);
    setSubmitLoading(false);
    if (success) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] w-[95vw] p-4 sm:p-6 overflow-hidden flex flex-col max-h-[90vh]">
        <DialogHeader className="shrink-0 mb-2">
          <DialogTitle className="text-xl font-bold text-gray-800">
            {isEditing ? "Edit User" : "Tambah User Baru"}
          </DialogTitle>
        </DialogHeader>

        {/* 
          PERBAIKAN: 
          - Ditambahkan overflow-x-hidden untuk mencegah scroll kiri-kanan
          - Padding disesuaikan (px-2 pt-2 pb-6) agar focus ring tidak menyentuh batas yang memicu scrollbar
        */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 overflow-y-auto overflow-x-hidden px-2 pt-2 pb-6 custom-scrollbar shrink"
        >
          <div className="space-y-1.5">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <User size={16} className="text-[#07b8a3]" /> Username
            </label>
            <Input
              required
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className="focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1 w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold flex items-center gap-2 text-gray-700">
              <User size={16} className="text-[#07b8a3]" /> Nama Lengkap
            </label>
            <Input
              required
              value={formData.fullname}
              onChange={(e) =>
                setFormData({ ...formData, fullname: e.target.value })
              }
              className="focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1 w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center justify-between text-gray-700">
              <span className="flex items-center gap-2">
                <Shield size={16} className="text-[#07b8a3]" /> Role / Hak Akses
              </span>
              <span className="text-[10px] font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                {formData.roles?.length || 0} Dipilih
              </span>
            </label>

            <div className="grid grid-cols-2 gap-2 p-2.5 bg-gray-50/50 border border-gray-200 rounded-xl w-full">
              {AVAILABLE_ROLES.map((r) => {
                const isSelected = formData.roles?.includes(r.id);
                return (
                  <div
                    key={r.id}
                    onClick={() => toggleRole(r.id)}
                    className={`flex items-center justify-between p-2 rounded-lg border text-[11px] sm:text-xs font-medium cursor-pointer transition-all ${
                      isSelected
                        ? "bg-teal-50 border-[#07b8a3] text-teal-800 font-bold shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <span className="truncate mr-2" title={r.label}>
                      {r.label}
                    </span>
                    <div
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 rounded border flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-[#07b8a3] border-[#07b8a3] text-white"
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {formData.roles?.some((r) => ["lab", "verifikator"].includes(r)) && (
            <div className="space-y-1.5 w-full">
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
                <SelectTrigger className="w-full focus:ring-[#07b8a3] h-auto min-h-[40px] text-left">
                  <SelectValue placeholder="-- Pilih Instalasi --" />
                </SelectTrigger>
                <SelectContent className="max-w-[90vw] sm:max-w-[460px] max-h-[250px]">
                  {instalasiList.map((inst) => (
                    <SelectItem
                      key={inst.id}
                      value={inst.id.toString()}
                      className="whitespace-normal py-2 text-sm"
                    >
                      {inst.nama_instalasi}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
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
              className="focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1 w-full"
            />
          </div>

          <DialogFooter className="pt-4 flex flex-row gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-full flex-1 h-10"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitLoading}
              className="w-full flex-1 h-10 bg-[#07b8a3] hover:bg-hover text-white font-bold shadow-md transition-colors"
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
