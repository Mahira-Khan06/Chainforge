import api from './axiosInstance';

export const getHabits = async () => {
  const { data } = await api.get('/api/habits');
  return data;
};

export const createHabit = async ({ name, emoji }) => {
  const { data } = await api.post('/api/habits', { name, emoji });
  return data;
};

export const updateHabit = async (id, { name, emoji }) => {
  const { data } = await api.put(`/api/habits/${id}`, { name, emoji });
  return data;
};

export const deleteHabit = async (id) => {
  const { data } = await api.delete(`/api/habits/${id}`);
  return data;
};