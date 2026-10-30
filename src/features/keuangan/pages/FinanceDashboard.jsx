import React, { useState, useEffect } from "react";
import { fetchFinanceDashboardData } from "../api/financeApi";
import { FinanceSummaryCards } from "../components/FinanceSummaryCards";
import { FinancePaymentChart } from "../components/FinancePaymentChart";
import { FinanceRevenueChart } from "../components/FinanceRevenueChart";
import { FinanceRecentTable } from "../components/FinanceRecentTable";
import { Calendar } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function FinanceDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("this_month");
  const { toast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await fetchFinanceDashboardData(period);
      if (result.success) {
        setData(result.data);
      } else {
        throw new Error("Gagal mengambil data");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Terjadi Kesalahan",
        description: "Gagal memuat data keuangan dari server.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [period]);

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

  if (loading && !data) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-4 border-[#07b8a3] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header & Filter */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Laporan Keuangan
          </h2>
          <p className="text-sm text-slate-500">
            Ringkasan pendapatan dan status tagihan pasien.
          </p>
        </div>

        <div className="relative w-full lg:w-48">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Calendar size={16} className="text-slate-400" />
          </div>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            disabled={loading}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#07b8a3] shadow-sm appearance-none cursor-pointer"
          >
            <option value="today">Hari Ini</option>
            <option value="this_week">Minggu Ini</option>
            <option value="this_month">Bulan Ini</option>
            <option value="this_year">Tahun Ini</option>
            <option value="all_time">Semua Waktu</option>
          </select>
        </div>
      </div>

      {/* Cards & Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-3">
          <FinanceSummaryCards
            summary={data?.summary}
            getPeriodLabel={getPeriodLabel}
          />
        </div>

        <div className="md:col-span-2 h-[400px]">
          <FinanceRevenueChart chartData={data?.chartData} />
        </div>
        <div className="md:col-span-1 h-[400px]">
          <FinancePaymentChart summary={data?.summary} />
        </div>
      </div>

      {/* Data Table */}
      <FinanceRecentTable
        recentData={data?.recentData}
        onRefreshNeeded={loadData}
      />
    </div>
  );
}
