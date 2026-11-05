import React from "react";
import {
  FileBarChart,
  ArrowUpDown,
  Search,
  RefreshCw,
  CloudUpload,
  FileText,
  Download,
} from "lucide-react";

// Import komponen Shadcn UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function HeaderControls({
  user,
  sortBy,
  setSortBy,
  searchTerm,
  setSearchTerm,
  loading,
  fetchData,
  handleForceBackup,
  setShowPdfModal,
  onExportExcel,
}) {
  // Helper Multi-Role Check
  const hasRole = (...rolesToMatch) => {
    const userRoles = user?.roles || (user?.role ? [user.role] : []);
    return userRoles.some((r) => rolesToMatch.includes(r));
  };

  // Cek apakah user murni Kepala Labkesmas (View Only)
  const isReadOnlyManager =
    hasRole("kepala_labkesmas") &&
    !hasRole("admin", "manajemen", "input", "kasir");

  return (
    <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 print:hidden">
      {/* Bagian Kiri: Judul & Ikon */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-[#07b8a3]/10 rounded-xl text-[#07b8a3]">
          <FileBarChart size={28} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800 tracking-tight">
            Manajemen Laporan
          </h2>
          <p className="text-gray-500 text-sm font-medium">
            Cetak hasil uji (LHU) dan export data laporan.
          </p>
        </div>
      </div>

      {/* Bagian Kanan: Filter & Aksi */}
      <div className="flex flex-col lg:flex-row items-center gap-4 w-full xl:w-auto xl:ml-auto">
        {/* Grup Filter (Sort & Search) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-[180px] bg-white h-10">
              <div className="flex items-center gap-2 text-gray-600">
                <ArrowUpDown size={16} className="text-gray-400" />
                <SelectValue placeholder="Urutkan Data" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Terbaru</SelectItem>
              <SelectItem value="oldest">Terlama</SelectItem>
              <SelectItem value="name_asc">Nama (A-Z)</SelectItem>
            </SelectContent>
          </Select>

          <div className="relative w-full sm:w-[280px]">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <Input
              type="text"
              placeholder="Cari Data Pasien..."
              className="pl-10 h-10 w-full bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tombol Refresh */}
        <Button
          variant="outline"
          size="icon"
          onClick={fetchData}
          className="hidden lg:flex h-10 w-10 shrink-0 text-gray-600"
          title="Refresh Data"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </Button>

        {/* Grup Tombol Aksi */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
          {hasRole("admin") && (
            <Button
              onClick={handleForceBackup}
              className="w-full sm:w-auto bg-slate-700 hover:bg-slate-800 text-white shadow-md shadow-slate-200 h-10 font-semibold"
              title="Force Backup Database"
            >
              <CloudUpload size={18} className="mr-2" /> Backup DB
            </Button>
          )}

          {/* Tombol Recap PDF disembunyikan untuk Kepala Labkesmas */}
          {!isReadOnlyManager && (
            <Button
              onClick={() => setShowPdfModal(true)}
              className="w-full sm:w-auto bg-yellow-600 hover:bg-yellow-700 text-white shadow-md shadow-yellow-200 h-10 font-semibold"
              title="Download Rekap PDF"
            >
              <FileText size={18} className="mr-2" /> Recap PDF
            </Button>
          )}

          {!isReadOnlyManager && (
            <Button
              onClick={onExportExcel}
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-200 h-10 font-semibold"
            >
              <Download size={18} className="mr-2" /> Export Excel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
