import React, { useState } from "react";
import { Plus, Search, Shield } from "lucide-react";
import { useUsers } from "../hooks/useUsers";
import UserTable from "../components/UserTable";
import UserFormDialog from "../components/UserFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function UserManagementPage() {
  const { users, loading, instalasiList, deleteUser, saveUser } = useUsers();
  const [searchTerm, setSearchTerm] = useState("");

  // State untuk kontrol Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.fullname &&
        u.fullname.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  const handleAddNew = () => {
    setIsEditing(false);
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setIsEditing(true);
    setSelectedUser({
      id: user.id,
      username: user.username,
      fullname: user.fullname || "",
      password: "",
      roles: Array.isArray(user.roles)
        ? user.roles
        : user.role
          ? [user.role]
          : ["input"],
      instalasi_id: user.instalasi_id ? user.instalasi_id.toString() : "",
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Shield className="text-cyan-600" /> Manajemen User
          </h2>
          <p className="text-gray-500 text-sm">
            Kelola akun dan hak akses pengguna sistem.
          </p>
        </div>
        <Button
          onClick={handleAddNew}
          className="bg-teal-500 hover:bg-teal-600 text-white shadow-md"
        >
          <Plus size={18} className="mr-2" /> Tambah User
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <Input
            type="text"
            placeholder="Cari username atau nama..."
            className="pl-10 bg-gray-50 border-gray-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-xs text-gray-400 font-medium">
          Total: {filteredUsers.length} Users
        </div>
      </div>

      <UserTable
        users={filteredUsers}
        loading={loading}
        onEdit={handleEdit}
        onDelete={deleteUser}
      />

      <UserFormDialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={selectedUser}
        isEditing={isEditing}
        onSubmit={saveUser}
        instalasiList={instalasiList}
      />
    </div>
  );
}
