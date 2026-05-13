import api from './axiosInstance';

// POST /api/auth/register — returns { token, user }
export const register = async ({ name, email, password }) => {
  const { data } = await api.post('/api/auth/register', { name, email, password });
  return data;
};

// POST /api/auth/login — returns { token, user }
export const login = async ({ email, password }) => {
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
};

// GET /api/auth/me — restores session from stored token, returns { user }
export const getMe = async () => {
  const { data } = await api.get('/api/auth/me');
  return data;
};

// PUT /api/auth/profile — returns { user }
export const updateProfile = async ({ name }) => {
  const { data } = await api.put('/api/auth/profile', { name });
  return data;
};