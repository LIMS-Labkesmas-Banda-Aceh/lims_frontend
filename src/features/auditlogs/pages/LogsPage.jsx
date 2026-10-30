import React, { useState, useEffect, useCallback } from "react";
import { getLoginLogs, getAccLogs } from "../api/logsApi";
import LoginLogTable from "../components/LoginLogTable";
import AccLogTable from "../components/AccLogTable";

// Shadcn UI Components
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { History, ShieldCheck, UserCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LogsPage() {
  const [activeTab, setActiveTab] = useState("login");
  const [loginLogs, setLoginLogs] = useState([]);
  const [accLogs, setAccLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === "login") {
        const data = await getLoginLogs();
        if (data.success) setLoginLogs(data.data);
      } else {
        const data = await getAccLogs();
        if (data.success) setAccLogs(data.data);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <History className="w-6 h-6 text-cyan-600" />
            Activity Logs
          </h1>
          <p className="text-sm text-gray-500">
            Pemantauan jejak aktivitas user dan status validasi di LIMS
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchLogs}
          disabled={loading}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Data
        </Button>
      </div>

      {/* Tabs Container */}
      <Card>
        <CardContent className="p-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 max-w-md mb-6 bg-gray-100/80">
              <TabsTrigger value="login" className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Log Login User
              </TabsTrigger>
              <TabsTrigger value="acc" className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Log ACC / Validasi
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-700">
                    Riwayat Akses Login
                  </h3>
                  <span className="text-xs text-gray-400">
                    Menampilkan 100 aktivitas terbaru
                  </span>
                </div>
                {loading ? (
                  <p className="text-sm text-gray-500 py-4">
                    Memuat data log login...
                  </p>
                ) : (
                  <LoginLogTable logs={loginLogs} />
                )}
              </div>
            </TabsContent>

            <TabsContent value="acc">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-700">
                    Riwayat Validasi Hasil Uji
                  </h3>
                  <span className="text-xs text-gray-400">
                    Menampilkan 100 aktivitas terbaru
                  </span>
                </div>
                {loading ? (
                  <p className="text-sm text-gray-500 py-4">
                    Memuat data log ACC...
                  </p>
                ) : (
                  <AccLogTable logs={accLogs} />
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
