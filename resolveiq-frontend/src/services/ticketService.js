import { api } from './api';

export const ticketService = {
  async getAll() {
    const { data } = await api.get('/tickets');
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/tickets/${id}`);
    return data;
  },
  async getByEmployee(employeeId) {
    const { data } = await api.get(`/tickets/employee/${employeeId}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/tickets', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/tickets/${id}`, payload);
    return data;
  },
  async updateStatus(id, payload) {
    const { data } = await api.patch(`/tickets/${id}/status`, payload);
    return data;
  },
  async remove(id) {
    await api.delete(`/tickets/${id}`);
  },
};
