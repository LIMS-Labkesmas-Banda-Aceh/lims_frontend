import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { userService } from "../services/userService";

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [instalasiList, setInstalasiList] = useState([]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengambil data user");
    } finally {
      setLoading(false);
    }
  };

  const fetchInstalasi = async () => {
    try {
      const data = await userService.getInstalasi();
      setInstalasiList(data);
    } catch (error) {
      console.error("Gagal load instalasi", error);
    }
  };

  const deleteUser = async (id, username) => {
    if (!confirm(`Yakin ingin menghapus user ${username}?`)) return;
    try {
      await userService.delete(id);
      toast.success("User berhasil dihapus");
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menghapus user");
    }
  };

  const saveUser = async (formData, isEditing) => {
    try {
      const rolesArray = formData.roles || (formData.role ? [formData.role] : ["input"]);
      const hasLabRole = rolesArray.some((r) => ["lab", "verifikator"].includes(r));

      if (isEditing) {
        const payload = {
          username: formData.username,
          fullname: formData.fullname,
          roles: rolesArray,
          role: rolesArray[0], // Fallback kompatibilitas
          instalasi_id: hasLabRole ? formData.instalasi_id : null,
        };
        if (formData.password) payload.password = formData.password;

        await userService.update(formData.id, payload);
        toast.success("Data user diperbarui");
      } else {
        if (!formData.password) {
          toast.warn("Password wajib diisi untuk user baru");
          return false;
        }

        const submitData = {
          ...formData,
          roles: rolesArray,
          role: rolesArray[0],
          instalasi_id: hasLabRole ? formData.instalasi_id : null,
        };

        await userService.create(submitData);
        toast.success("User baru berhasil dibuat");
      }
      fetchUsers();
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || "Terjadi kesalahan";
      toast.error(msg);
      return false;
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchInstalasi();
  }, []);

  return {
    users,
    loading,
    instalasiList,
    deleteUser,
    saveUser,
  };
}