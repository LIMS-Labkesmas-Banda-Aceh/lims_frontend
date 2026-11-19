import React, { useState, useEffect, useCallback } from "react";
import { toast } from "@/components/ui/toast";
import { Calendar, FileText, Printer, Loader2 } from "lucide-react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

import { FinanceSummaryCards } from "../components/FinanceSummaryCards";
import { FinanceRevenueChart } from "../components/FinanceRevenueChart";
import { FinanceRecentTable } from "../components/FinanceRecentTable";
import { Button } from "@/components/ui/button";
import { fetchFinanceDashboardData } from "../api/financeApi";
import FinancePrintTemplate from "../components/FinancePrintTemplate";
import { useAuth } from "@/context/AuthContext";

// Helper Toast Adapter untuk Shadcn UI
const showToast = (type, title, description) => {
  if (typeof toast.add === "function") {
    toast.add({
      type,
      title,
      description,
    });
  } else {
    toast({
      variant: type === "error" ? "destructive" : "default",
      title,
      description,
    });
  }
};

export default function FinanceDashboard() {
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("this_month");

  // 2. AMBIL DATA USER DARI CONTEXT
  const { user: currentUser } = useAuth();

  const fetchFinanceData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchFinanceDashboardData(period);
      if (data.success) {
        setFinanceData(data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data keuangan:", error);
      showToast("error", "Gagal", "Gagal memuat data keuangan");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchFinanceData();
  }, [fetchFinanceData]);

  useEffect(() => {
    const handleFocus = () => {
      fetchFinanceData();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchFinanceData]);

  const getPeriodLabel = () => {
    const labels = {
      today: "Hari Ini",
      this_week: "Minggu Ini",
      this_month: "Bulan Ini",
      this_year: "Tahun Ini",
      all_time: "Semua Waktu",
    };
    return labels[period] || period;
  };

  // Utility format rupiah untuk dilempar ke print template
  const formatRupiah = (num) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num || 0);
  };

  const exportToExcel = async () => {
    const dataToExport = financeData?.recentData || [];
    if (dataToExport.length === 0) return;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Laporan Keuangan");

    worksheet.columns = [
      { header: "No Registrasi", key: "no_reg", width: 20 },
      { header: "Tanggal", key: "tanggal", width: 15 },
      { header: "Nama Pasien", key: "nama_pasien", width: 30 },
      { header: "Asal Sampel", key: "asal_sampel", width: 18 },
      { header: "No Invoice", key: "no_invoice", width: 20 },
      { header: "Status Pembayaran", key: "status", width: 18 },
      { header: "Total Biaya (Rp)", key: "total_biaya", width: 20 },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF3F4F6" },
    };

    dataToExport.forEach((item) => {
      worksheet.addRow({
        no_reg: item.no_reg,
        tanggal: new Date(item.created_at).toLocaleDateString("id-ID"),
        nama_pasien: item.nama_pasien,
        asal_sampel: item.asal_sampel || "Mandiri",
        no_invoice: item.no_invoice || "-",
        status:
          item.status_pembayaran === "sudah_bayar"
            ? "Lunas"
            : item.status_pembayaran === "belum_bayar"
              ? "Belum Bayar"
              : "Gratis",
        total_biaya: item.total_biaya,
      });
    });

    try {
      const buffer = await workbook.xlsx.writeBuffer();
      const fileName = `Laporan_Keuangan_${period}_${new Date()
        .toLocaleDateString("id-ID")
        .replaceAll("/", "-")}.xlsx`;
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, fileName);
    } catch (error) {
      console.error("Gagal men-generate file Excel:", error);
    }
  };

  const printPDF = () => {
    globalThis.print();
  };

  if (loading && !financeData) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <Loader2 className="w-10 h-10 text-[#07b8a3] animate-spin" />
        <p className="text-sm text-slate-500">Memuat data keuangan...</p>
      </div>
    );
  }

  return (
    <div
      id="print-section"
      className="space-y-6 animate-fade-in print-container relative"
    >
      {/* UI BROWSER NORMAL (Disembunyikan saat di-print) */}
      <div className="print-hide">
        {/* Header & Filter */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 pb-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Laporan Keuangan
            </h2>
            <p className="text-sm text-slate-500">
              Ringkasan pendapatan, status pembayaran, dan transaksi lab
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative grow lg:grow-0">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar size={16} className="text-slate-400" />
              </div>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full lg:w-48 pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#07b8a3] transition-all cursor-pointer shadow-sm"
                disabled={loading}
              >
                <option value="today">Hari Ini</option>
                <option value="this_week">Minggu Ini</option>
                <option value="this_month">Bulan Ini</option>
                <option value="this_year">Tahun Ini</option>
                <option value="all_time">Semua Waktu</option>
              </select>
            </div>

            <Button
              variant="outline"
              onClick={exportToExcel}
              className="text-emerald-700 border-emerald-200 hover:bg-emerald-50 bg-white"
            >
              <FileText size={16} className="mr-2" />
              <span className="hidden sm:inline">Export Excel</span>
            </Button>

            <Button
              onClick={printPDF}
              className="bg-slate-800 text-white hover:bg-slate-900 shadow-sm"
            >
              <Printer size={16} className="mr-2" />
              <span className="hidden sm:inline">Cetak PDF</span>
            </Button>
          </div>
        </div>

        {loading && financeData && (
          <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-[1px] rounded-2xl"></div>
        )}

        {/* Summary Cards */}
        <FinanceSummaryCards summary={financeData?.summary} />

        {/* Chart */}
        <FinanceRevenueChart chartData={financeData?.chartData} />

        {/* Data Table */}
        <FinanceRecentTable
          recentData={financeData?.recentData}
          summary={financeData?.summary}
          refreshData={fetchFinanceData}
        />
      </div>

      {/* ========================================= */}
      {/* UI CETAK KHUSUS (Hanya tampil saat print) */}
      {/* ========================================= */}
      <FinancePrintTemplate
        financeData={financeData}
        periodLabel={getPeriodLabel()}
        formatRupiah={formatRupiah}
        currentUser={currentUser} /* 3. TAMBAHKAN INI */
      />

      {/* STYLING CETAK PDF */}
      <style>{`
        @media print {
          /* Matikan semua margin/padding bawaan container */
          .print-container { padding: 0 !important; margin: 0 !important; box-shadow: none !important; border: none !important; }
          /* Sembunyikan elemen browser (chart, filter, dll) */
          .print-hide { display: none !important; }
        }
      `}</style>
    </div>
  );
}
