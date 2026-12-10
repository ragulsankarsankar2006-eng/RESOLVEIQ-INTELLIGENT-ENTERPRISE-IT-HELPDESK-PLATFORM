import { api } from './api';

export const dashboardService = {
  async getAdminDashboard() {
    const { data } = await api.get('/dashboard/admin');
    return data;
  },
  async getEmployeeDashboard(employeeId) {
    const { data } = await api.get(`/dashboard/employee/${employeeId}`);
    return data;
  },
  async getEngineerDashboard() {
    const { data } = await api.get('/dashboard/engineer');
    return data;
  },
};
