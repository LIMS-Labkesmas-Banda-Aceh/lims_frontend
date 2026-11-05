import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  CreditCard,
  Printer,
  Calendar,
  Inbox,
  Check,
} from "lucide-react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";
import api from "../api/axios";

export default function FinanceDashboard() {
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState(null);

  // State untuk filter
  const [period, setPeriod] = useState("this_month");
  const [statusFilter, setStatusFilter] = useState("all"); // all | belum_bayar | sudah_bayar | gratis

  // Fetch data setiap kali period berubah
  useEffect(() => {
    fetchFinanceData();
  }, [period]);

  const fetchFinanceData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/registrations/finance/dashboard", {
        params: { period },
      });
      if (res.data.success) {
        setFinanceData(res.data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data keuangan:", error);
      toast.error("Gagal memuat data keuangan");
    } finally {
      setLoading(false);
    }
  };

  // Handler Konfirmasi Pembayaran Kasir
  const handleConfirmPayment = async (id, namaPasien) => {
    if (
      !window.confirm(`Konfirmasi pembayaran lunas untuk pasien ${namaPasien}?`)
    ) {
      return;
    }

    try {
      setConfirmingId(id);
      const res = await api.put(`/registrations/${id}/pay`);
      if (res.data.success) {
        toast.success(`Pembayaran ${namaPasien} berhasil dikonfirmasi LUNAS!`);
        fetchFinanceData(); // Refresh data dashboard
      }
    } catch (error) {
      console.error("Gagal konfirmasi pembayaran:", error);
      toast.error(
        error.response?.data?.message || "Gagal mengonfirmasi pembayaran",
      );
    } finally {
      setConfirmingId(null);
    }
  };

  const formatIDR = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  // Filtering data tabel lokal berdasarkan statusFilter
  const filteredRecentData = (financeData?.recentData || []).filter((item) => {
    if (statusFilter === "all") return true;
    return item.status_pembayaran === statusFilter;
  });

  // Export ke Excel
  const exportToExcel = async () => {
    if (!filteredRecentData || filteredRecentData.length === 0) return;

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

    filteredRecentData.forEach((item) => {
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

  if (loading && !financeData) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <div className="w-10 h-10 border-4 border-gray-100 border-t-cyan-500 rounded-full animate-spin"></div>
        <p className="text-sm text-gray-500">Memuat data keuangan...</p>
      </div>
    );
  }

  return (
    <div
      id="print-section"
      className="space-y-6 animate-fade-in print-container relative"
    >
      {/* HEADER & ACTIONS (Hidden on Print) */}
      <div className="print-hide flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Laporan Keuangan</h2>
          <p className="text-sm text-gray-500">
            Ringkasan pendapatan, status pembayaran, dan transaksi lab
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Filter Periode Waktu */}
          <div className="relative flex-grow lg:flex-grow-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar size={16} className="text-gray-400" />
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full lg:w-48 pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all cursor-pointer shadow-sm"
              disabled={loading}
            >
              <option value="today">Hari Ini</option>
              <option value="this_week">Minggu Ini</option>
              <option value="this_month">Bulan Ini</option>
              <option value="this_year">Tahun Ini</option>
              <option value="all_time">Semua Waktu</option>
            </select>
          </div>

          {/* Export Buttons */}
          <button
            onClick={exportToExcel}
            className="flex-1 lg:flex-none justify-center flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 rounded-lg font-medium text-sm transition-colors cursor-pointer"
          >
            <FileText size={16} />{" "}
            <span className="hidden sm:inline">Export Excel</span>
          </button>
          <button
            onClick={printPDF}
            className="flex-1 lg:flex-none justify-center flex items-center gap-2 px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 shadow-sm shadow-gray-400/20 rounded-lg font-medium text-sm transition-colors cursor-pointer"
          >
            <Printer size={16} />{" "}
            <span className="hidden sm:inline">Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* HEADER KHUSUS PRINT */}
      <div className="hidden print-only-header mb-8 pb-4 border-b-2 border-gray-800">
        <h1 className="text-2xl font-bold text-black mb-1">
          Laporan Rincian Transaksi Keuangan
        </h1>
        <div className="flex justify-between text-sm text-gray-600">
          <p>
            Periode: <strong>{getPeriodLabel()}</strong>
          </p>
          <p>
            Dicetak pada:{" "}
            {new Date().toLocaleDateString("id-ID", { dateStyle: "full" })}
          </p>
        </div>
      </div>

      {loading && financeData && (
        <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-[1px] rounded-2xl print-hide"></div>
      )}

      {/* SUMMARY CARDS (4 METRIK UTAMA) */}
      <div className="print-hide grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Pendapatan Realized (Lunas) */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-5 text-white shadow-lg shadow-emerald-200/50 relative overflow-hidden">
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-emerald-100 text-xs font-semibold uppercase tracking-wider mb-1">
                Pendapatan (Lunas)
              </p>
              <h3 className="text-2xl font-bold tracking-tight">
                {formatIDR(financeData?.summary?.total_revenue)}
              </h3>
            </div>
            <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
              <TrendingUp size={22} className="text-white" />
            </div>
          </div>
          <p className="text-xs text-emerald-100 mt-3 opacity-90 relative z-10">
            {financeData?.summary?.paid_count || 0} Transaksi Terbayar
          </p>
          <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full blur-2xl"></div>
        </div>

        {/* Potensi Piutang (Belum Bayar) */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-lg shadow-amber-200/50 relative overflow-hidden">
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-amber-100 text-xs font-semibold uppercase tracking-wider mb-1">
                Belum Dibayar (Pending)
              </p>
              <h3 className="text-2xl font-bold tracking-tight">
                {formatIDR(financeData?.summary?.pending_revenue)}
              </h3>
            </div>
            <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
              <Clock size={22} className="text-white" />
            </div>
          </div>
          <p className="text-xs text-amber-100 mt-3 opacity-90 relative z-10">
            {financeData?.summary?.unpaid_count || 0} Pasien Menunggu Bayar
          </p>
          <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full blur-2xl"></div>
        </div>

        {/* Pasien Lunas */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex justify-between items-start hover:shadow-md transition-shadow group">
          <div>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">
              Pasien Lunas
            </p>
            <h3 className="text-2xl font-bold text-gray-800">
              {financeData?.summary?.paid_count || 0}{" "}
              <span className="text-xs font-normal text-gray-400">pasien</span>
            </h3>
            <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
              <CheckCircle2 size={12} /> Pembayaran Diverifikasi
            </p>
          </div>
          <div className="p-2.5 bg-emerald-50 group-hover:bg-emerald-100 transition-colors rounded-xl text-emerald-600">
            <CreditCard size={22} />
          </div>
        </div>

        {/* Total Pasien Registrasi */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex justify-between items-start hover:shadow-md transition-shadow group">
          <div>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">
              Total Registrasi
            </p>
            <h3 className="text-2xl font-bold text-gray-800">
              {financeData?.summary?.total_transactions || 0}{" "}
              <span className="text-xs font-normal text-gray-400">pasien</span>
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              Termasuk {financeData?.summary?.free_count || 0} Pasien Gratis
            </p>
          </div>
          <div className="p-2.5 bg-purple-50 group-hover:bg-purple-100 transition-colors rounded-xl text-purple-600">
            <Users size={22} />
          </div>
        </div>
      </div>

      {/* CHART SECTION (Hidden on Print) */}
      <div className="print-hide bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-gray-800">Grafik Pendapatan</h3>
          <span className="text-xs text-gray-400">Transaksi status lunas</span>
        </div>

        {financeData?.chartData?.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={financeData.chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(tick) =>
                    new Date(tick).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })
                  }
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={20}
                />
                <YAxis
                  tickFormatter={(tick) => `Rp ${tick / 1000}k`}
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip
                  formatter={(value) => formatIDR(value)}
                  labelFormatter={(label) =>
                    new Date(label).toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })
                  }
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 20px -2px rgb(0 0 0 / 0.1)",
                    fontWeight: "500",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  activeDot={{ r: 6, strokeWidth: 0, fill: "#059669" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 w-full flex flex-col justify-center items-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
            <Inbox size={40} className="text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium text-sm">
              Belum ada pendapatan lunas di periode ini
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Pilih periode waktu lain atau konfirmasi transaksi pending.
            </p>
          </div>
        )}
      </div>

      {/* TABEL RINCIAN TRANSAKSI */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print-table-container">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print-hide">
          <div>
            <h3 className="font-bold text-lg text-gray-800">
              Rincian Transaksi Pasien
            </h3>
            <p className="text-xs text-gray-500">
              Menampilkan {filteredRecentData.length} data registrasi
            </p>
          </div>

          {/* Filter Tab Status Pembayaran */}
          <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-medium self-stretch sm:self-auto">
            <button
              onClick={() => setStatusFilter("all")}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === "all"
                  ? "bg-white text-gray-800 shadow-xs font-bold"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter("belum_bayar")}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === "belum_bayar"
                  ? "bg-white text-amber-700 shadow-xs font-bold"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Belum Bayar ({financeData?.summary?.unpaid_count || 0})
            </button>
            <button
              onClick={() => setStatusFilter("sudah_bayar")}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === "sudah_bayar"
                  ? "bg-white text-emerald-700 shadow-xs font-bold"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Lunas ({financeData?.summary?.paid_count || 0})
            </button>
            <button
              onClick={() => setStatusFilter("gratis")}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                statusFilter === "gratis"
                  ? "bg-white text-purple-700 shadow-xs font-bold"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Gratis ({financeData?.summary?.free_count || 0})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80 text-gray-500 text-xs uppercase tracking-wider print:bg-gray-100 print:text-black">
                <th className="px-6 py-4 font-semibold print:py-2">
                  No Reg / Invoice
                </th>
                <th className="px-6 py-4 font-semibold print:py-2">Tanggal</th>
                <th className="px-6 py-4 font-semibold print:py-2">
                  Nama Pasien & Jenis
                </th>
                <th className="px-6 py-4 font-semibold print:py-2 text-center">
                  Status Pembayaran
                </th>
                <th className="px-6 py-4 font-semibold text-right print:py-2">
                  Total Biaya
                </th>
                <th className="px-6 py-4 font-semibold text-center print:hide">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 print:divide-gray-300">
              {filteredRecentData.length > 0 ? (
                filteredRecentData.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-gray-50/50 transition-colors print:hover:bg-transparent"
                  >
                    <td className="px-6 py-4 print:py-2">
                      <div className="font-medium text-cyan-600 print:text-black">
                        {row.no_reg}
                      </div>
                      <div className="text-xs text-gray-400 print:text-gray-600">
                        {row.no_invoice || "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 print:text-black print:py-2">
                      {new Date(row.created_at).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-sm print:py-2">
                      <div className="font-medium text-gray-800 print:text-black">
                        {row.nama_pasien}
                      </div>
                      <span className="text-[11px] text-gray-400">
                        {row.asal_sampel || "Mandiri"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center print:py-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border print:border-none print:p-0 ${
                          row.status_pembayaran === "sudah_bayar"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : row.status_pembayaran === "belum_bayar"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-purple-50 text-purple-700 border-purple-200"
                        }`}
                      >
                        {row.status_pembayaran === "sudah_bayar" && (
                          <CheckCircle2 size={12} />
                        )}
                        {row.status_pembayaran === "belum_bayar" && (
                          <AlertCircle size={12} />
                        )}
                        {row.status_pembayaran === "sudah_bayar"
                          ? "Lunas"
                          : row.status_pembayaran === "belum_bayar"
                            ? "Belum Bayar"
                            : "Gratis"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-800 text-right print:text-black print:py-2">
                      {formatIDR(row.total_biaya)}
                    </td>
                    <td className="px-6 py-4 text-center print:hide">
                      {row.status_pembayaran === "belum_bayar" ? (
                        <button
                          onClick={() =>
                            handleConfirmPayment(row.id, row.nama_pasien)
                          }
                          disabled={confirmingId === row.id}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all flex items-center gap-1 mx-auto cursor-pointer disabled:opacity-50"
                        >
                          <Check size={14} /> Konfirmasi Lunas
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400 italic">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="p-3 bg-gray-50 rounded-full mb-3">
                        <FileText size={24} className="text-gray-400" />
                      </div>
                      <p className="text-gray-500 text-sm font-medium">
                        Belum ada transaksi pada kategori ini.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* STYLING CETAK PDF */}
      <style jsx>{`
        @media print {
          .print-container {
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }
          .print-hide {
            display: none !important;
          }
          .print-only-header {
            display: block !important;
          }
          .print-table-container {
            border: none !important;
            box-shadow: none !important;
          }
          table {
            border: 1px solid #e5e7eb !important;
          }
          th,
          td {
            border-bottom: 1px solid #e5e7eb !important;
          }
          th {
            background-color: #f3f4f6 !important;
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}
