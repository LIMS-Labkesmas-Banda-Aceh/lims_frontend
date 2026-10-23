// src/features/logs/components/AccLogTable.jsx
import React from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  User,
  Syringe,
  CheckSquare,
  ShieldCheck,
  Clock,
  FileText,
} from "lucide-react";

export default function AccLogTable({ logs = [] }) {
  // Helper fungsi format tanggal & jam
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleString("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  return (
    <div className="rounded-md border bg-white overflow-hidden shadow-xs">
      <Table>
        <TableHeader className="bg-gray-50/80">
          <TableRow>
            <TableHead className="w-[40px] font-bold">No</TableHead>
            <TableHead className="font-bold">Sampel & Pasien</TableHead>
            <TableHead className="font-bold">Petugas Input</TableHead>
            <TableHead className="font-bold">Petugas Sampling</TableHead>
            <TableHead className="font-bold">Petugas Verifikator</TableHead>
            <TableHead className="font-bold">Dokter / Validator</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                Belum ada data aktivitas / validasi.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((item, index) => (
              <TableRow key={item.id} className="hover:bg-gray-50/50">
                <TableCell className="font-medium text-gray-600">
                  {index + 1}
                </TableCell>

                {/*  No Sampel & Nama Pasien  */}
                <TableCell>
                  <div className="font-semibold text-cyan-700 font-mono text-xs">
                    {item.no_sampel_lab || "-"}
                  </div>
                  <div className="font-medium text-gray-800 text-xs">
                    {item.nama_pasien || "-"}
                  </div>
                  {item.created_at && (
                    <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                      <FileText className="w-3 h-3 text-cyan-500" />
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  )}
                </TableCell>

                {/* Petugas Input  */}
                <TableCell>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800">
                    <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{item.petugas_input || "-"}</span>
                  </div>
                  {item.created_at && (
                    <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  )}
                </TableCell>

                {/* Petugas Sampling  */}
                <TableCell>
                  {item.pemeriksa ? (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800">
                        <Syringe className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span>{item.pemeriksa}</span>
                      </div>
                      {item.waktu_pengambilan && (
                        <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(item.waktu_pengambilan)}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">
                      - Belum Sampling -
                    </span>
                  )}
                </TableCell>

                {/*  Petugas Verifikator  */}
                <TableCell>
                  {item.verifikator ? (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800">
                        <CheckSquare className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>{item.verifikator}</span>
                      </div>
                      {item.verified_at && (
                        <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(item.verified_at)}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">
                      - Belum Verifikasi -
                    </span>
                  )}
                </TableCell>

                {/* Dokter / Validator  */}
                <TableCell>
                  {item.validator ? (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{item.validator}</span>
                      </div>
                      {item.validated_at && (
                        <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(item.validated_at)}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">
                      - Belum Validasi -
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
