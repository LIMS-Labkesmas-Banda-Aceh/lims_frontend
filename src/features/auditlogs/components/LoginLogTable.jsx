import React, { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Clock,
  Monitor,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function LoginLogTable({ logs = [] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Hitung data yang dipaginasi
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return logs.slice(startIndex, startIndex + itemsPerPage);
  }, [logs, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const totalData = logs.length;
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalData);

  return (
    <div className="rounded-md border bg-white overflow-hidden shadow-xs flex flex-col h-full">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-gray-50/80">
            <TableRow>
              <TableHead className="w-[50px] font-bold">No</TableHead>
              <TableHead className="font-bold">Nama User</TableHead>
              <TableHead className="font-bold">Role</TableHead>
              <TableHead className="font-bold">Instalasi</TableHead>
              <TableHead className="font-bold">Waktu Login</TableHead>
              <TableHead className="font-bold">IP Address</TableHead>
              <TableHead className="font-bold text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-8 text-gray-500"
                >
                  Belum ada data log login.
                </TableCell>
              </TableRow>
            ) : (
              paginatedLogs.map((item, index) => (
                <TableRow key={item.id} className="hover:bg-gray-50/50">
                  {/* Penomoran yang benar menyesuaikan halaman */}
                  <TableCell className="font-medium text-gray-600">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </TableCell>

                  <TableCell>
                    <div className="font-semibold text-gray-800">
                      {item.users?.fullname || "-"}
                    </div>
                    <div className="text-xs text-gray-400">
                      @{item.users?.username}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className="capitalize bg-blue-50 text-blue-700 border-blue-200"
                    >
                      <Shield className="w-3 h-3 mr-1" />
                      {item.users?.role || "user"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-gray-600">
                    {item.users?.master_instalasi?.nama_instalasi || "-"}
                  </TableCell>

                  <TableCell className="text-gray-600 text-xs">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </div>
                  </TableCell>

                  <TableCell className="text-gray-500 text-xs font-mono">
                    <div className="flex items-center gap-1">
                      <Monitor className="w-3.5 h-3.5 text-gray-400" />
                      {item.ip_address || "-"}
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                      {item.status || "SUCCESS"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* FOOTER PAGINASI */}
      {totalData > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 border-t border-gray-100 gap-4 mt-auto">
          <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
            <span>Tampilkan:</span>
            <select
              className="border border-gray-200 rounded-md bg-white px-2 py-1 text-gray-700 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1); // Reset ke halaman pertama jika batas diubah
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="hidden sm:inline">
              Menampilkan {startItem}-{endItem} dari {totalData} log
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="w-8 h-8 rounded-lg border-gray-200 text-gray-600"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={16} />
            </Button>
            <span className="text-sm font-semibold text-gray-600 px-2">
              Hal {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="w-8 h-8 rounded-lg border-gray-200 text-gray-600"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
