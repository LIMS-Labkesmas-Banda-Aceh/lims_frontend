import React from "react";
import { Edit2, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function UserTable({ users, loading, onEdit, onDelete }) {
  const getRoleVariant = (role) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "lab":
        return "default";
      case "BMN":
        return "outline";
      case "validator":
        return "secondary";
      case "kasir":
        return "outline";
      default:
        return "secondary";
    }
  };

  return (
    <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50/80">
          <TableRow>
            <TableHead className="px-6 py-4 font-semibold text-gray-600">
              Username
            </TableHead>
            <TableHead className="px-6 py-4 font-semibold text-gray-600">
              Role / Hak Akses
            </TableHead>
            <TableHead className="px-6 py-4 font-semibold text-gray-600">
              Tanggal Dibuat
            </TableHead>
            <TableHead className="px-6 py-4 font-semibold text-gray-600 text-center">
              Aksi
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={4} className="h-32 text-center text-gray-400">
                Memuat data...
              </TableCell>
            </TableRow>
          ) : users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="h-32 text-center text-gray-400">
                Tidak ada user.
              </TableCell>
            </TableRow>
          ) : (
            users.map((item) => {
              // Mengambil array `roles` atau fallback ke `role` tunggal
              const roleList =
                Array.isArray(item.roles) && item.roles.length > 0
                  ? item.roles
                  : item.role
                    ? [item.role]
                    : ["input"];

              return (
                <TableRow
                  key={item.id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#07b8a3] flex items-center justify-center text-white font-bold text-sm shadow-sm">
                        {(item.fullname || item.username)
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800">
                          {item.fullname || "No Name"}
                        </span>
                        <span className="text-xs text-gray-500 font-medium">
                          @{item.username}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {roleList.map((r) => (
                        <Badge
                          key={r}
                          variant={getRoleVariant(r)}
                          className="uppercase text-[10px] tracking-wider px-2 py-0.5"
                        >
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-gray-500 font-mono text-sm">
                    {new Date(item.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-lg"
                        onClick={() => onEdit(item)}
                      >
                        <Edit2 size={18} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg"
                        onClick={() => onDelete(item.id, item.username)}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
