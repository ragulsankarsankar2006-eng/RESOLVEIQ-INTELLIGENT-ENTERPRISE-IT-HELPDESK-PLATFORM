import { api } from './api';

export const employeeService = {
  async getAll() {
    const { data } = await api.get('/employees');
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/employees/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/employees', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/employees/${id}`, payload);
    return data;
  },
  async remove(id) {
    await api.delete(`/employees/${id}`);
  },
};
