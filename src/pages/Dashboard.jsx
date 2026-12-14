import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import {
  Menu,
  Users,
  Clock,
  CheckCircle2,
  Calendar,
  FileCheck,
  FlaskConical,
  PackageCheck,
  PlusCircle,
  Syringe,
  CheckSquare,
  Loader2,
} from "lucide-react";

// --- Shadcn UI Components ---
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Components & Features
import Sidebar from "../components/Sidebar";
import RegistrationForm from "../features/registration/components/RegistrationsForm";
import RegistrationList from "../features/registration/components/RegistrationList";
import RegistrationDetail from "../features/registration/components/RegistrationDetail";
import UserManagementPage from "../features/users/pages/UserManagementPage";
import MasterPemeriksaan from "../features/master-pemeriksaan/pages/MasterPemeriksaanPage";
import KeslingRegistrationForm from "../features/registration/components/KeslingRegistrationForm";
import MikrobiologiRegistrationForm from "../features/registration/components/MikrobiologiRegistrationForm";
import ReagenInventoryPage from "@/features/reagen/pages/ReagenInventoryPage";

// --- IMPORT FEATURE-BASED ---
import LabQueue from "../features/lab/pages/LabQueue";
import DataManagement from "../features/data-management/pages/DataManagement";
import ValidationQueue from "./ValidationQueue";
import SamplerQueue from "../features/sampling/pages/SamplingPage";
import FinanceDashboard from "../features/keuangan/pages/FinanceDashboard";
import SystemSettings from "./SystemSettings";
import LogsPage from "../features/auditlogs/pages/LogsPage";

const VIEW_TITLES = {
  overview: "Dashboard",
  "create-klinis": "Registrasi Patologi Klinik",
  "create-kesling": "Registrasi Kesehatan Lingkungan",
  "create-mikro": "Registrasi Mikrobiologi",
  list: "Data Pasien",
  detail: "Detail Registrasi",
  sampler: "Ambil Sampel",
  "lab-queue": "Ruang Lab",
  validation: "Validasi Dokter",
  management: "Laporan & Data",
  master: "Master Data",
  finance: "Keuangan",
  gudang: "Gudang Reagen & BMHP",
  users: "User Management",
  logs: "Logs & Aktivitas",
  settings: "Pengaturan Sistem",
};

const StatCard = ({ title, value, icon: Icon, colorClass, subtext }) => (
  <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden relative group">
    <div
      className={`absolute bottom-0 left-0 h-1 w-full opacity-50 transition-opacity group-hover:opacity-100 ${colorClass.split(" ")[0]}`}
    />
    <CardContent className="p-5 flex items-start justify-between relative z-10 bg-white">
      <div>
        <p className="text-sm font-bold text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-extrabold text-slate-800">{value}</h3>
        {subtext && (
          <p className="text-xs text-slate-400 mt-1 font-medium">{subtext}</p>
        )}
      </div>
      <div
        className={`p-3 rounded-xl transition-transform group-hover:scale-105 ${colorClass}`}
      >
        <Icon size={24} />
      </div>
    </CardContent>
  </Card>
);

const DashboardOverview = ({
  data,
  stats,
  onChangeView,
  onRefresh,
  userRoles = [],
}) => {
  const canViewPatientData = userRoles.some((r) =>
    ["admin", "input", "kasir", "manajemen", "kepala_labkesmas"].includes(r),
  );
  const isPureLab =
    userRoles.some((r) =>
      ["lab", "lab_input", "lab_verifikator"].includes(r),
    ) && !canViewPatientData;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard
          title="Total Registrasi"
          value={stats?.total || 0}
          icon={Users}
          colorClass="bg-blue-50/80 text-blue-600"
          subtext="Hari ini"
        />
        <StatCard
          title="Terdaftar"
          value={stats?.terdaftar || 0}
          icon={Clock}
          colorClass="bg-slate-100/80 text-slate-600"
          subtext="Menunggu sampel"
        />
        <StatCard
          title="Antrian Sampel"
          value={stats?.in_sampling || 0}
          icon={Syringe}
          colorClass="bg-red-50/80 text-red-600"
          subtext="Sedang diambil"
        />
        <StatCard
          title="Diterima Lab"
          value={stats?.diterima_lab || 0}
          icon={PackageCheck}
          colorClass="bg-indigo-50/80 text-indigo-600"
          subtext="Sampel diterima"
        />
        <StatCard
          title="Proses Lab"
          value={stats?.proses_lab || 0}
          icon={FlaskConical}
          colorClass="bg-amber-50/80 text-amber-600"
          subtext="Sedang dianalisis"
        />
        <StatCard
          title="Verifikasi Lab"
          value={stats?.menunggu_verifikasi || 0}
          icon={CheckSquare}
          colorClass="bg-sky-50/80 text-sky-600"
          subtext="Menunggu ACC Verifikator"
        />
        <StatCard
          title="Selesai Uji"
          value={stats?.selesai_uji || 0}
          icon={FileCheck}
          colorClass="bg-purple-50/80 text-purple-600"
          subtext="Menunggu validasi dokter"
        />
        <StatCard
          title="Selesai"
          value={stats?.selesai || 0}
          icon={CheckCircle2}
          colorClass="bg-teal-50/80 text-[#07b8a3]"
          subtext="Hasil keluar"
        />
      </div>

      {!isPureLab && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <FlaskConical size={20} className="text-[#07b8a3]" /> Pasien
                Terbaru
              </h3>
              <Button
                variant="link"
                onClick={() => onChangeView("list")}
                className="text-[#07b8a3] hover:text-[#058172] font-bold px-0"
              >
                Lihat Semua
              </Button>
            </div>
            <RegistrationList
              data={data}
              onViewDetail={(item) => onChangeView("detail", item)}
              onRefresh={onRefresh}
              isDashboard={true}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const [view, setView] = useState("overview");
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [registrations, setRegistrations] = useState([]);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const userRoles = user?.roles || (user?.role ? [user.role] : []);
  const hasRole = (...rolesToMatch) =>
    userRoles.some((r) => rolesToMatch.includes(r));

  // AUTO-ROUTING VIEW UNTUK PETUGAS LAB MURNI & BMN MURNI
  useEffect(() => {
    if (!user) return;
    const canViewPatientData = userRoles.some((r) =>
      ["admin", "input", "kasir", "manajemen", "kepala_labkesmas"].includes(r),
    );
    const isPureLab =
      userRoles.some((r) =>
        ["lab", "lab_input", "lab_verifikator"].includes(r),
      ) && !canViewPatientData;

    const isPureBmn =
      userRoles.includes("bmn") &&
      !canViewPatientData &&
      !userRoles.some((r) =>
        ["lab", "lab_input", "lab_verifikator"].includes(r),
      );

    if (isPureLab) {
      setView("lab-queue");
    } else if (isPureBmn) {
      setView("gudang");
    }
  }, [user, userRoles]);

  const fetchMainData = useCallback(async () => {
    try {
      const resData = await api.get("/registrations");
      setRegistrations(
        Array.isArray(resData.data.data) ? resData.data.data : [],
      );

      const resStats = await api.get("/registrations/stats");
      if (resStats.data.success) {
        const d = resStats.data.data;
        setStats({
          total: Number(d.total || 0),
          terdaftar: Number(d.waiting_queue || 0),
          in_sampling: Number(d.in_sampling || 0),
          diterima_lab: Number(d.diterima_lab || 0),
          proses_lab: Number(d.in_testing || 0),
          menunggu_verifikasi: Number(d.waiting_verification || 0),
          selesai_uji: Number(d.waiting_validation || 0),
          selesai: Number(d.completed || 0),
        });
      }
    } catch (error) {
      console.error("Sinkronisasi gagal:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const canViewPatientData = userRoles.some((r) =>
      [
        "admin",
        "input",
        "kasir",
        "manajemen",
        "kepala_labkesmas",
        "sampler",
        "lab",
        "lab_input",
        "lab_verifikator",
        "validator",
      ].includes(r),
    );

    if (canViewPatientData) {
      fetchMainData();
    } else {
      setLoading(false);
    }
  }, [user, userRoles, fetchMainData]);

  const handleChangeView = useCallback(
    async (newView, item = null) => {
      const canViewPatientData = userRoles.some((r) =>
        ["admin", "input", "kasir", "manajemen", "kepala_labkesmas"].includes(
          r,
        ),
      );
      const isPureLab =
        userRoles.some((r) =>
          ["lab", "lab_input", "lab_verifikator"].includes(r),
        ) && !canViewPatientData;

      if (isPureLab && (newView === "list" || newView === "detail")) return;

      if (newView === "detail" && item) {
        try {
          const res = await api.get(`/registrations/${item.id}`);
          setSelectedRegistration(res.data.success ? res.data.data : item);
        } catch (error) {
          console.error("Gagal mengambil rincian pasien:", error);
          setSelectedRegistration(item);
        }
      } else if (item) {
        setSelectedRegistration(item);
      } else {
        setSelectedRegistration(null);
      }

      setView(newView);
      setIsMobileOpen(false);
    },
    [userRoles],
  );

  const displayRolesHeader = userRoles.length
    ? userRoles.join(", ").toUpperCase()
    : "STAFF";

  const currentHeaderTitle = VIEW_TITLES[view] || view.replace("-", " ");

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar
        currentView={view}
        setView={setView}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />

      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? "md:ml-0" : "md:ml-64"}`}
      >
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 px-6 py-4 flex justify-between items-center border-b border-slate-100 shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden text-slate-500 hover:bg-slate-100"
            >
              <Menu size={24} />
            </Button>

            {isSidebarCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarCollapsed(false)}
                className="hidden md:flex text-slate-500 hover:bg-slate-100 mr-2"
              >
                <Menu size={24} />
              </Button>
            )}

            <div>
              <h2 className="text-xl font-extrabold text-slate-800 capitalize tracking-tight">
                {currentHeaderTitle}
              </h2>
              <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5 mt-0.5">
                <Calendar size={12} className="text-[#07b8a3]" />{" "}
                {new Date().toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="block text-sm font-bold text-slate-800">
              {user?.fullname}
            </span>
            <span className="text-[10px] text-[#07b8a3] uppercase font-black tracking-wider">
              {displayRolesHeader}
            </span>
          </div>
        </header>

        <main className="p-6 md:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="w-10 h-10 text-[#07b8a3] animate-spin" />
              <p className="text-slate-500 font-medium text-sm">
                Menyinkronkan Data...
              </p>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto">
              {view === "overview" &&
                (hasRole("bmn") &&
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
                ) ? (
                  <ReagenInventoryPage />
                ) : (
                  <DashboardOverview
                    data={registrations}
                    stats={stats}
                    onChangeView={handleChangeView}
                    onRefresh={fetchMainData}
                    userRoles={userRoles}
                  />
                ))}
              {view === "create-klinis" && (
                <RegistrationForm
                  onSuccess={() => {
                    fetchMainData();
                    setView("list");
                  }}
                />
              )}
              {view === "create-kesling" && (
                <KeslingRegistrationForm
                  onSuccess={() => {
                    fetchMainData();
                    setView("list");
                  }}
                />
              )}
              {view === "create-mikro" && (
                <MikrobiologiRegistrationForm
                  onSuccess={() => {
                    fetchMainData();
                    setView("list");
                  }}
                />
              )}

              {view === "list" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                      Data Pasien
                    </h2>
                    {hasRole("admin", "input") && (
                      <Button
                        onClick={() => setView("create-klinis")}
                        className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold h-10 px-4"
                      >
                        <PlusCircle size={18} className="mr-2" /> Tambah Baru
                      </Button>
                    )}
                  </div>
                  <RegistrationList
                    data={registrations}
                    onViewDetail={(i) => handleChangeView("detail", i)}
                    onRefresh={fetchMainData}
                  />
                </div>
              )}
              {view === "finance" && <FinanceDashboard />}
              {view === "detail" && (
                <RegistrationDetail
                  data={selectedRegistration}
                  onBack={() => setView("list")}
                />
              )}
              {view === "gudang" && <ReagenInventoryPage />}
              {view === "lab-queue" && (
                <LabQueue onRefreshStats={fetchMainData} />
              )}
              {view === "sampler" && (
                <SamplerQueue onRefreshStats={fetchMainData} />
              )}
              {view === "validation" && (
                <ValidationQueue onRefreshStats={fetchMainData} />
              )}
              {view === "management" && (
                <DataManagement onRefreshStats={fetchMainData} />
              )}
              {view === "master" && <MasterPemeriksaan />}
              {view === "users" && <UserManagementPage />}
              {view === "settings" && <SystemSettings />}
              {view === "logs" && <LogsPage />}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
