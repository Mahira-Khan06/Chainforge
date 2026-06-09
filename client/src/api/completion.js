import api from './axiosInstance';

export const getToday = async () => {
  const { data } = await api.get('/api/completions/today');
  return data;
};

export const getStats = async (days = 30) => {
  const { data } = await api.get(`/api/completions/stats?days=${days}`);
  return data;
};

export const getHistory = async (habitId) => {
  const { data } = await api.get(`/api/completions/${habitId}`);
  return data;
};

export const logCompletion = async (habitId) => {
  const { data } = await api.post('/api/completions', { habitId });
  return data;
};

export const removeCompletion = async (habitId) => {
  const { data } = await api.delete(`/api/completions/${habitId}/today`);
  return data;
};