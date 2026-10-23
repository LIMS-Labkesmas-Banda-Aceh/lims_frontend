import React from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Shield, Clock, Monitor } from 'lucide-react';

export default function LoginLogTable({ logs = [] }) {
  return (
    <div className="rounded-md border bg-white overflow-hidden shadow-xs">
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
              <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                Belum ada data log login.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((item, index) => (
              <TableRow key={item.id} className="hover:bg-gray-50/50">
                <TableCell className="font-medium text-gray-600">{index + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold text-gray-800">{item.users?.fullname || '-'}</div>
                  <div className="text-xs text-gray-400">@{item.users?.username}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize bg-blue-50 text-blue-700 border-blue-200">
                    <Shield className="w-3 h-3 mr-1" />
                    {item.users?.role || 'user'}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-600">
                  {item.users?.master_instalasi?.nama_instalasi || '-'}
                </TableCell>
                <TableCell className="text-gray-600 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {new Date(item.created_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </TableCell>
                <TableCell className="text-gray-500 text-xs font-mono">
                  <div className="flex items-center gap-1">
                    <Monitor className="w-3.5 h-3.5 text-gray-400" />
                    {item.ip_address || '-'}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                    {item.status || 'SUCCESS'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}