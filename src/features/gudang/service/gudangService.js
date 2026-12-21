import api from "@/api/axios";

export const gudangService = {
  getMasterStok(params = {}) {
    return api.get("/gudang", { params });
  },
  getLogs(params = {}) {
    return api.get("/gudang/logs", { params });
  },
  stockIn(payload) {
    return api.post("/gudang/stock-in", payload);
  },
  withdrawStock(payload) {
    return api.post("/gudang/withdraw", payload);
  },
  adjustStock(payload) {
    return api.post("/gudang/adjust", payload);
  },
  updateBarang(id, payload) {
    return api.put(`/gudang/${id}`, payload);
  },
  deleteBarang(id) {
    return api.delete(`/gudang/${id}`);
  },
};
