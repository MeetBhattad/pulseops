import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pulseops_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const fetchIncidents = async (params = {}) => {
  const response = await api.get('/incidents', { params });
  return response.data;
};

export const fetchStats = async () => {
  const response = await api.get('/incidents/stats');
  return response.data.data ?? response.data;
};

export const createIncident = async (incidentData) => {
  const response = await api.post('/incidents', incidentData);
  return response.data;
};

export const updateIncident = async (id, incidentData) => {
  const response = await api.put(`/incidents/${id}`, incidentData);
  return response.data;
};

export const deleteIncident = async (id) => {
  const response = await api.delete(`/incidents/${id}`);
  return response.data;
};

export const fetchIncidentById = async (id) => {
  const response = await api.get(`/incidents/${id}`);
  return response.data.data ?? response.data;
};

export default api;