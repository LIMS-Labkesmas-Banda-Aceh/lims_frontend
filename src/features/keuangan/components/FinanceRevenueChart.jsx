import React from "react";
import { formatRupiah } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export function FinanceRevenueChart({ chartData }) {
  return (
    <Card className="shadow-sm border-slate-200 h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-slate-800">
          Grafik Pendapatan
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        {chartData?.length > 0 ? (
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
                formatter={(value) => formatRupiah(value)}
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
        ) : (
          <div className="h-full w-full flex flex-col justify-center items-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <Inbox size={40} className="text-slate-300 mb-3" />
            <p className="text-slate-500 font-medium text-sm">
              Belum ada data pendapatan
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
