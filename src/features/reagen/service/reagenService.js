import api from "@/api/axios";

export const reagenService = {
  getInventory(params = {}) {
    return api.get("/reagen", { params });
  },

  getAlerts(days = 60) {
    return api.get("/reagen/alerts", { params: { days } });
  },

  getInstalasi() {
    return api.get("/master/instalasi");
  },

  getLogs(params = {}) {
    return api.get("/reagen/logs", { params });
  },

  getRecap(params = {}) {
    return api.get("/reagen/recap", { params });
  },

  createReagen(payload) {
    return api.post("/reagen", payload);
  },

  stockIn(reagenId, payload) {
    return api.post(`/reagen/${reagenId}/stock-in`, payload);
  },

  withdrawStock(reagenId, payload) {
    return api.post(`/reagen/${reagenId}/withdraw`, payload);
  },

  adjustStock(reagenId, payload) {
    return api.post(`/reagen/${reagenId}/adjust`, payload);
  },

  deleteReagen(reagenId) {
    return api.delete(`/reagen/${reagenId}`);
  },
};
