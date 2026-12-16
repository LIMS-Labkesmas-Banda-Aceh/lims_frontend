import React from "react";
import { Layers, AlertTriangle, Calendar, UserCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function ReagenSummaryCards({ totalItems, alerts, canManageWarehouse }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500">Total Katalog</p>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">
              {totalItems}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Item aktif di gudang
            </p>
          </div>
          <div className="p-3 rounded-xl bg-teal-50 text-[#07b8a3]">
            <Layers size={22} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500">Stok Menipis</p>
            <h3 className="text-2xl font-extrabold text-amber-600 mt-1">
              {alerts.low_stock_count}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Di bawah batas minimum
            </p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <AlertTriangle size={22} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500">
              Hampir / Sudah Expired
            </p>
            <h3 className="text-2xl font-extrabold text-red-600 mt-1">
              {alerts.expiring_batch_count}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Batch dalam 60 hari
            </p>
          </div>
          <div className="p-3 rounded-xl bg-red-50 text-red-600">
            <Calendar size={22} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500">Hak Akses Anda</p>
            <h3 className="text-base font-extrabold text-slate-800 mt-1">
              {canManageWarehouse ? "BMN / Admin" : "Mode Lihat"}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {canManageWarehouse
                ? "Dapat input masuk & keluar"
                : "Hanya melihat stok & rekap"}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <UserCheck size={22} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
