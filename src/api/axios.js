import axios from "axios";
import { toast } from "@/components/ui/toast";

const baseURL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

const api = axios.create({
  baseURL: baseURL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const requestUrl = error.config?.url || "";

      switch (error.response.status) {
        case 401:
          if (!requestUrl.includes("/login")) {
            localStorage.clear();
            globalThis.location.href = "/login";
          }
          break;
        case 403: {
          const message =
            error.response.data?.message ||
            "Akses ditolak: Hak akses role Anda tidak mencukupi.";
          console.error("Akses ditolak:", error.response.data);

          // Cek opsi jika halaman caller ingin me-skip toast otomatis
          if (!error.config?.skipGlobalToast) {
            if (typeof toast.add === "function") {
              toast.add({
                type: "error",
                title: "Akses Ditolak",
                description: message,
              });
            } else if (typeof toast === "function") {
              toast({
                variant: "destructive",
                title: "Akses Ditolak",
                description: message,
              });
            }
          }
          break;
        }
        case 404:
          console.error("Endpoint tidak ditemukan:", requestUrl);
          break;
        case 500:
          console.error("Server error:", error.response.data);
          break;
        default:
          console.error("API Error:", error.response.data);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
