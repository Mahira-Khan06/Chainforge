import api from './axiosInstance';

export const register = async ({ name, email, password }) => {
  const { data } = await api.post('/api/auth/register', { name, email, password });
  return data;
};

export const login = async ({ email, password }) => {
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
};

export const getMe = async () => {
  const { data } = await api.get('/api/auth/me');
  return data;
};

export const updateProfile = async ({ name }) => {
  const { data } = await api.put('/api/auth/profile', { name });
  return data;
};