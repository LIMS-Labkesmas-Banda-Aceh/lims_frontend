import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Inbox } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FinanceRevenueChart({ chartData }) {
  const formatIDR = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number || 0);
  };

  return (
    <Card className="print-hide border-slate-200 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex justify-between items-center text-lg text-slate-800">
          <span>Grafik Pendapatan</span>
          <span className="text-xs text-slate-400 font-normal">
            Transaksi status lunas
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {chartData?.length > 0 ? (
          <div className="h-72 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#07b8a3" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#07b8a3" stopOpacity={0} />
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
                  stroke="#07b8a3"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  activeDot={{ r: 6, strokeWidth: 0, fill: "#058172" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 w-full flex flex-col justify-center items-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200 mt-4">
            <Inbox size={40} className="text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium text-sm">
              Belum ada pendapatan lunas di periode ini
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
