// financeApi.js
import api from "../../../api/axios";

export const fetchFinanceDashboardData = async (period) => {
  const res = await api.get("/registrations/finance/dashboard", {
    params: { period },
  });
  return res.data;
};

export const confirmPayment = async (id) => {
  const res = await api.put(`/registrations/${id}/pay`);
  return res.data;
};

export const updateInvoice = async (id, invoiceData) => {
  const res = await api.put(`/registrations/${id}`, invoiceData);
  return res.data;
};

export const fetchLastInvoice = async () => {
  const res = await api.get("/registrations/last-invoice");
  return res.data;
};
