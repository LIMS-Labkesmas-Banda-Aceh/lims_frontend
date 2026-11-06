import {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import api from "../api/axios";
import { toast } from "@/components/ui/toast";
import PropTypes from "prop-types";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cek apakah user sudah login saat aplikasi dibuka (refresh)
  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const res = await api.get("/users/profile");
          setUser(res.data.data);
        } catch (error) {
          console.error("Gagal ambil profile", error);
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    };
    checkUser();
  }, []);

  const logout = useCallback((reason = "Berhasil logout") => {
    localStorage.removeItem("token");
    setUser(null);

    toast.add?.({
      type: "info",
      title: "Logout",
      description: reason,
    }) ||
      toast({
        title: "Informasi",
        description: reason,
      });

    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }, []);

  const login = async (username, password) => {
    try {
      const res = await api.post("/users/login", { username, password });
      const { token, user } = res.data.data;

      localStorage.setItem("token", token);
      setUser(user);
      if (typeof toast.add === "function") {
        toast.add({
          type: "success",
          title: "Berhasil Log In",
          description: `Selamat datang, ${user.fullname}!`,
        });
      } else {
        toast({
          title: "Berhasil Log In",
          description: `Selamat datang, ${user.fullname}!`,
        });
      }

      return { success: true };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Terjadi kesalahan pada server. Silakan coba lagi.";

      return { success: false, message: errorMessage };
    }
  };

  // ==========================================
  // HELPER MULTI-ROLE & READ-ONLY CHECK
  // ==========================================
  const hasRole = useCallback(
    (...rolesToMatch) => {
      if (!user) return false;
      const userRoles = Array.isArray(user?.roles)
        ? user.roles
        : user?.role
          ? [user.role]
          : [];

      // Jika user memiliki role admin, selalu punya akses
      if (userRoles.includes("admin")) return true;

      return rolesToMatch.some((roleToMatch) => {
        // Jika komponen meminta role "lab", izinkan juga jika user memiliki role lab_input atau lab_verifikator
        if (roleToMatch === "lab") {
          return userRoles.some((r) =>
            ["lab", "lab_input", "lab_verifikator"].includes(r),
          );
        }
        return userRoles.includes(roleToMatch);
      });
    },
    [user],
  );

  const isReadOnly = useMemo(() => {
    if (!user) return false;
    const isManager = hasRole("kepala_labkesmas");
    const hasOperationalRole = hasRole(
      "admin",
      "lab",
      "lab_input",
      "lab_verifikator",
      "input",
      "validator",
      "kasir",
      "manajemen",
    );
    return isManager && !hasOperationalRole;
  }, [user, hasRole]);

  // IDLE TIMER LOGIC (30 Menit)
  useEffect(() => {
    if (!user) return;

    let timeoutId;
    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logout("Sesi berakhir karena tidak ada aktivitas selama 30 menit.");
      }, 1800000);
    };

    resetTimer();

    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    const handleUserActivity = () => {
      resetTimer();
    };

    events.forEach((event) => {
      window.addEventListener(event, handleUserActivity);
    });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach((event) => {
        window.removeEventListener(event, handleUserActivity);
      });
    };
  }, [user, logout]);

  // Masukkan hasRole dan isReadOnly ke value Context
  const authContextValue = useMemo(
    () => ({
      user,
      login,
      logout: () => logout(),
      loading,
      hasRole,
      isReadOnly,
    }),
    [user, loading, logout, hasRole, isReadOnly],
  );

  return (
    <AuthContext.Provider value={authContextValue}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
