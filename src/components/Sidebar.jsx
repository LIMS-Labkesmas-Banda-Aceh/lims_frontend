import React, { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  ChevronRight,
  ChevronDown,
  PlusCircle,
  ShieldCheck,
  UserCog,
  Database,
  FlaskConical,
  FileBarChart,
  Syringe,
  FileCheck,
  Wallet,
  User,
  KeyRound,
  Save,
  Settings,
  History,
  ChevronLeft,
  Package,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/axios";
import { toast } from "@/components/ui/toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function SidebarDevButton({ label }) {
  const handleClick = () => {
    if (typeof toast.add === "function") {
      toast.add({
        type: "info",
        title: "Informasi",
        description: `Fitur ${label} sedang dalam masa pengembangan `,
      });
    } else {
      toast({
        title: "Informasi",
        description: `Fitur ${label} sedang dalam masa pengembangan `,
      });
    }
  };
  return (
    <button
      onClick={handleClick}
      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all text-slate-500 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-between group"
    >
      <span>{label}</span>
      <span className="text-[10px] text-amber-600 font-bold bg-amber-100/80 px-1.5 py-0.5 rounded border border-amber-200 group-hover:bg-amber-200 transition-colors">
        Dev
      </span>
    </button>
  );
}

export default function Sidebar({
  currentView,
  setView,
  isMobileOpen,
  setIsMobileOpen,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
}) {
  const { user, logout, hasRole } = useAuth();
  const [userInstalasiName, setUserInstalasiName] = useState("");

  const displayRoles = user?.roles?.length
    ? user.roles.join(", ").toUpperCase()
    : user?.role
      ? String(user.role).toUpperCase()
      : "Staff";
  const [isRegistrasiOpen, setIsRegistrasiOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    username: "",
    fullname: "",
    password: "",
  });

  React.useEffect(() => {
    const fetchMyInstalasi = async () => {
      if (user?.instalasi_id && hasRole("lab")) {
        try {
          const res = await api.get("/master/instalasi");
          if (res.data.success) {
            const myInst = res.data.data.find(
              (i) => String(i.id) === String(user.instalasi_id),
            );
            if (myInst) setUserInstalasiName(myInst.nama_instalasi);
          }
        } catch (error) {
          console.error("Gagal load nama instalasi", error);
        }
      }
    };
    fetchMyInstalasi();
  }, [user, hasRole]);

  const handleOpenProfile = () => {
    setProfileForm({
      username: user?.username || "",
      fullname: user?.fullname || "",
      password: "",
    });
    setIsProfileModalOpen(true);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingProfile(true);
    try {
      const payload = {
        username: profileForm.username,
        fullname: profileForm.fullname,
      };
      if (profileForm.password) payload.password = profileForm.password;
      await api.put("/users/profile", payload);

      if (typeof toast.add === "function") {
        toast.add({
          type: "success",
          title: "Berhasil",
          description: "Profil berhasil diperbarui. Halaman akan dimuat ulang.",
        });
      } else {
        toast({
          title: "Berhasil",
          description: "Profil berhasil diperbarui. Halaman akan dimuat ulang.",
        });
      }

      setIsProfileModalOpen(false);
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      const errMsg =
        error.response?.data?.message || "Gagal memperbarui profil";
      if (typeof toast.add === "function") {
        toast.add({
          type: "error",
          title: "Gagal",
          description: errMsg,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Gagal",
          description: errMsg,
        });
      }
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 bg-white border-r border-slate-100 shadow-xl shadow-blue-100/50 transition-all duration-300 ease-in-out flex flex-col 
          ${isSidebarCollapsed ? "w-0 overflow-hidden" : "w-64"} 
          ${isMobileOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div className="h-16 flex items-center justify-center px-4 border-b border-slate-50 flex-none bg-white">
          <img
            src="/logo.svg"
            alt="Labkesmas Logo"
            className="h-10 w-auto object-contain"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 mt-2 custom-scrollbar">
          <p className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Menu Utama
          </p>

          {!(
            hasRole("bmn") &&
            !hasRole(
              "admin",
              "input",
              "kasir",
              "sampler",
              "lab",
              "lab_input",
              "lab_verifikator",
              "validator",
              "manajemen",
              "kepala_labkesmas",
            )
          ) && (
            <button
              onClick={() => {
                setView("overview");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "overview" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <LayoutDashboard
                  size={20}
                  className={
                    currentView === "overview"
                      ? "text-[#07b8a3]"
                      : "text-slate-400 group-hover:text-slate-600"
                  }
                />{" "}
                Dashboard
              </div>
              {currentView === "overview" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("input", "admin") && (
            <Collapsible
              open={isRegistrasiOpen}
              onOpenChange={setIsRegistrasiOpen}
              className="space-y-1"
            >
              <CollapsibleTrigger className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 group shrink-0">
                <div className="flex items-center gap-3">
                  <PlusCircle
                    size={20}
                    className="text-slate-400 group-hover:text-slate-600"
                  />{" "}
                  Registrasi Baru
                </div>
                {isRegistrasiOpen ? (
                  <ChevronDown size={16} className="text-slate-400" />
                ) : (
                  <ChevronRight size={16} className="text-slate-400" />
                )}
              </CollapsibleTrigger>
              <CollapsibleContent className="pl-4 pr-1 py-1 space-y-1 border-l-2 border-[#07b8a3]/20 ml-4 data-[state=open]:animate-slide-down data-[state=closed]:animate-slide-up">
                <button
                  onClick={() => {
                    setView("create-klinis");
                    if (window.innerWidth < 768) setIsMobileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${currentView === "create-klinis" ? "text-[#07b8a3] bg-[#07b8a3]/10" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  Patologi Klinik
                </button>
                <SidebarDevButton label="Kesehatan Lingkungan" />
                {/* <button
                  onClick={() => {
                    setView("create-kesling");
                    if (window.innerWidth < 768) setIsMobileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${currentView === "create-kesling" ? "text-[#07b8a3] bg-[#07b8a3]/10" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  Kesehatan Lingkungan
                </button> */}

                <SidebarDevButton label="Mikrobiologi" />

                {/* <button
                  onClick={() => {
                    setView("create-mikro");
                    if (window.innerWidth < 768) setIsMobileOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${currentView === "create-mikro" ? "text-[#07b8a3] bg-[#07b8a3]/10" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  Mikrobiologi
                </button> */}
              </CollapsibleContent>
            </Collapsible>
          )}

          {hasRole("input", "admin", "kepala_labkesmas", "kasir") && (
            <button
              onClick={() => {
                setView("list");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "list" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <FileText
                  size={20}
                  className={
                    currentView === "list"
                      ? "text-[#07b8a3]"
                      : "text-slate-400 group-hover:text-slate-600"
                  }
                />{" "}
                Data Pasien
              </div>
              {currentView === "list" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("sampler", "admin") && (
            <button
              onClick={() => {
                setView("sampler");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "sampler" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <Syringe
                  size={20}
                  className="text-slate-400 group-hover:text-slate-600"
                />{" "}
                Ambil Sampel
              </div>
              {currentView === "sampler" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("lab", "lab_input", "lab_verifikator", "admin") && (
            <button
              onClick={() => {
                setView("lab-queue");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "lab-queue" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <FlaskConical
                  size={20}
                  className="text-slate-400 group-hover:text-slate-600"
                />{" "}
                Ruang Lab
              </div>
              {currentView === "lab-queue" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("validator", "admin") && (
            <button
              onClick={() => {
                setView("validation");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "validation" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <FileCheck
                  size={20}
                  className="text-slate-400 group-hover:text-slate-600"
                />{" "}
                Validasi Dokter
              </div>
              {currentView === "validation" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("manajemen", "admin", "kepala_labkesmas") && (
            <button
              onClick={() => {
                setView("management");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "management" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <FileBarChart
                  size={20}
                  className="text-slate-400 group-hover:text-slate-600"
                />{" "}
                Laporan & Data
              </div>
              {currentView === "management" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("admin", "manajemen", "kasir") && (
            <button
              onClick={() => {
                setView("master");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "master" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <Database
                  size={20}
                  className={
                    currentView === "master"
                      ? "text-[#07b8a3]"
                      : "text-slate-400 group-hover:text-slate-600"
                  }
                />{" "}
                Master Data
              </div>
              {currentView === "master" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("kasir", "kepala_labkesmas", "admin") && (
            <button
              onClick={() => {
                setView("finance");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "finance" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <div className="flex items-center gap-3">
                <Wallet
                  size={20}
                  className="text-slate-400 group-hover:text-slate-600"
                />{" "}
                Keuangan
              </div>
              {currentView === "finance" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {/* Menu Gudang BMN — di luar blok admin agar role bmn, manajemen, dan kepala_labkesmas bisa mengakses */}
          {hasRole("bmn", "admin", "manajemen", "kepala_labkesmas") && (
            <button
              onClick={() => {
                setView("gudang");
                if (window.innerWidth < 768) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${
                currentView === "gudang"
                  ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Package
                  size={20}
                  className={
                    currentView === "gudang"
                      ? "text-[#07b8a3]"
                      : "text-slate-400 group-hover:text-slate-600"
                  }
                />{" "}
                Gudang BMN
              </div>
              {currentView === "gudang" && (
                <ChevronRight size={16} className="text-[#07b8a3]" />
              )}
            </button>
          )}

          {hasRole("admin") && (
            <>
              <button
                onClick={() => {
                  setView("users");
                  if (window.innerWidth < 768) setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 border border-dashed border-[#07b8a3]/30 mt-4 bg-[#07b8a3]/5 ${currentView === "users" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50"}`}
              >
                <div className="flex items-center gap-3">
                  <UserCog size={20} className="text-slate-400" /> User
                  Management
                </div>
              </button>

              <button
                onClick={() => {
                  setView("logs");
                  if (window.innerWidth < 768) setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "logs" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50"}`}
              >
                <div className="flex items-center gap-3">
                  <History
                    size={20}
                    className={
                      currentView === "logs"
                        ? "text-[#07b8a3]"
                        : "text-slate-400"
                    }
                  />{" "}
                  Logs & Aktivitas
                </div>
              </button>

              <button
                onClick={() => {
                  setView("settings");
                  if (window.innerWidth < 768) setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group shrink-0 ${currentView === "settings" ? "bg-[#07b8a3]/10 text-[#07b8a3] shadow-sm" : "text-slate-500 hover:bg-slate-50"}`}
              >
                <div className="flex items-center gap-3">
                  <Settings size={20} className="text-slate-400" /> Pengaturan
                  Sistem
                </div>
              </button>
            </>
          )}
        </div>

        <div className="w-full p-4 border-t border-slate-100 bg-white flex-none">
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 transition-all duration-200 hover:shadow-md hover:border-[#07b8a3]/30 group">
            <div className="flex items-center gap-3 overflow-hidden">
              <div
                onClick={handleOpenProfile}
                title="Update Profil"
                className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold border-2 border-white shadow-sm cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-[#07b8a3] transition-all ${hasRole("admin") ? "bg-gradient-to-br from-slate-700 to-slate-900 text-white" : "bg-gradient-to-br from-emerald-100 to-teal-200 text-[#07b8a3]"}`}
              >
                {user?.fullname?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex flex-col min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate leading-tight group-hover:text-[#07b8a3] transition-colors">
                  {user?.fullname}
                </p>
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wide truncate">
                  {displayRoles}
                </span>
              </div>
            </div>

            <AlertDialog>
              <AlertDialogTrigger
                className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-red-500 hover:shadow-sm transition-all duration-200 shrink-0 cursor-pointer"
                title="Keluar Aplikasi"
              >
                <LogOut size={18} strokeWidth={2.5} />
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-xl text-slate-800">
                    Konfirmasi Log Out
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                    Apakah Anda yakin ingin keluar dari aplikasi LIMS?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="font-bold border-slate-200">
                    Batal
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => logout()}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold"
                  >
                    Ya, Keluar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <p className="text-[10px] text-slate-400 mt-3 text-center">
            &copy; 2026 LIMS BLKM Banda Aceh
          </p>
        </div>
      </aside>

      <button
        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        className={`hidden md:flex fixed top-1/2 -translate-y-1/2 z-40 bg-white border border-slate-200 shadow-md p-1.5 rounded-full text-slate-500 hover:text-[#07b8a3] transition-all duration-300 ${isSidebarCollapsed ? "left-2" : "left-[244px]"}`}
        title={isSidebarCollapsed ? "Buka Sidebar" : "Tutup Sidebar"}
      >
        <ChevronLeft
          size={16}
          className={`transition-transform duration-300 ${isSidebarCollapsed ? "rotate-180" : ""}`}
        />
      </button>

      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800">
              Update Profil Saya
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleProfileSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User size={16} className="text-[#07b8a3]" /> Username
              </Label>
              <Input
                type="text"
                required
                className="bg-slate-50 focus:bg-white focus-visible:ring-[#07b8a3]"
                value={profileForm.username}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, username: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User size={16} className="text-[#07b8a3]" /> Nama Lengkap
              </Label>
              <Input
                type="text"
                required
                className="bg-slate-50 focus:bg-white focus-visible:ring-[#07b8a3]"
                value={profileForm.fullname}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, fullname: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <KeyRound size={16} className="text-[#07b8a3]" /> Password Baru
              </Label>
              <Input
                type="password"
                className="bg-slate-50 focus:bg-white focus-visible:ring-[#07b8a3]"
                value={profileForm.password}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, password: e.target.value })
                }
                placeholder="Kosongkan jika tidak ingin mengubah password"
              />
            </div>
            <DialogFooter className="pt-4 flex gap-3 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsProfileModalOpen(false)}
                className="flex-1 sm:flex-none border-slate-200"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingProfile}
                className="flex-1 sm:flex-none bg-[#07b8a3] hover:bg-[#058172] text-white font-bold flex items-center justify-center gap-2"
              >
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
