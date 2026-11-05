import React from "react";
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  Users,
  CreditCard,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function FinanceSummaryCards({ summary }) {
  const formatIDR = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  return (
    <div className="print-hide grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Pendapatan Lunas */}
      <Card className="bg-[#07b8a3] border-none text-white shadow-md relative overflow-hidden">
        <CardContent className="p-5">
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-teal-50 text-xs font-semibold uppercase tracking-wider mb-1">
                Pendapatan (Lunas)
              </p>
              <h3 className="text-2xl font-bold tracking-tight">
                {formatIDR(summary?.total_revenue)}
              </h3>
            </div>
            <div className="p-2.5 bg-white/20 rounded-xl">
              <TrendingUp size={22} className="text-white" />
            </div>
          </div>
          <p className="text-xs text-teal-100 mt-3 opacity-90 relative z-10">
            {summary?.paid_count || 0} Transaksi Terbayar
          </p>
        </CardContent>
      </Card>

      {/* Belum Bayar */}
      <Card className="bg-amber-500 border-none text-white shadow-md relative overflow-hidden">
        <CardContent className="p-5">
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-amber-50 text-xs font-semibold uppercase tracking-wider mb-1">
                Belum Dibayar
              </p>
              <h3 className="text-2xl font-bold tracking-tight">
                {formatIDR(summary?.pending_revenue)}
              </h3>
            </div>
            <div className="p-2.5 bg-white/20 rounded-xl">
              <Clock size={22} className="text-white" />
            </div>
          </div>
          <p className="text-xs text-amber-100 mt-3 opacity-90 relative z-10">
            {summary?.unpaid_count || 0} Pasien Menunggu Bayar
          </p>
        </CardContent>
      </Card>

      {/* Pasien Lunas */}
      <Card className="border border-slate-200 shadow-sm flex flex-col justify-center">
        <CardContent className="p-5 flex justify-between items-start">
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              Pasien Lunas
            </p>
            <h3 className="text-2xl font-bold text-slate-800">
              {summary?.paid_count || 0}{" "}
              <span className="text-xs font-normal text-slate-400">pasien</span>
            </h3>
            <p className="text-xs text-[#07b8a3] font-medium mt-2 flex items-center gap-1">
              <CheckCircle2 size={12} /> Pembayaran Diverifikasi
            </p>
          </div>
          <div className="p-2.5 bg-teal-50 text-[#07b8a3] rounded-xl">
            <CreditCard size={22} />
          </div>
        </CardContent>
      </Card>

      {/* Total Registrasi */}
      <Card className="border border-slate-200 shadow-sm flex flex-col justify-center">
        <CardContent className="p-5 flex justify-between items-start">
          <div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">
              Total Registrasi
            </p>
            <h3 className="text-2xl font-bold text-slate-800">
              {summary?.total_transactions || 0}{" "}
              <span className="text-xs font-normal text-slate-400">pasien</span>
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              Termasuk {summary?.free_count || 0} Pasien Gratis
            </p>
          </div>
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <Users size={22} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
