import api from '@/api/axios'; 

export const getLoginLogs = async () => {
  const res = await api.get('/logs/login-logs');
  return res.data;
};

export const getAccLogs = async () => {
  const res = await api.get('/logs/acc-logs');
  return res.data;
};