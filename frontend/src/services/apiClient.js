import axios from 'axios';

// Use relative URL so Vite proxy can handle it during development
const BASE_URL = '/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Interceptor for simple role/userId simulation
apiClient.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user && user.id) {
    config.params = {
      ...config.params,
      userId: user.id,
      role: user.role
    };
  }
  return config;
});

export const authApi = {
  login: async (email, password) => {
    return apiClient.get('auth');
  },
  updateProfile: (data) => apiClient.post('auth', data)
};

export const logsApi = {
  getLogs: (targetUserId = null) => apiClient.get('logs', { params: targetUserId ? { targetUserId } : {} }),
  clockIn: () => apiClient.post('logs', { action: 'clock-in' }),
  clockOut: () => apiClient.post('logs', { action: 'clock-out' }),
  updateLog: (logId, updates) => apiClient.patch('logs', { logId, updates })
};

export const leavesApi = {
  getLeaves: (targetUserId = null) => apiClient.get('leaves', { params: targetUserId ? { targetUserId } : {} }),
  requestLeave: (data) => apiClient.post('leaves', data),
  updateLeave: (leaveId, status) => apiClient.patch('leaves', { leaveId, status }),
  deleteLeave: (leaveId) => apiClient.delete('leaves', { params: { leaveId } })
};

export const shiftsApi = {
  // Templates
  getTemplates: () => apiClient.get(`shifts?type=templates`),
  createTemplate: (data) => apiClient.post('shifts', data, { params: { type: 'templates' } }),
  updateTemplate: (id, data) => apiClient.patch(`shifts?type=templates&id=${id}`, data),
  deleteTemplate: (id) => apiClient.delete(`shifts?type=templates&id=${id}`),
  
  // Assignments
  getAssignments: () => apiClient.get(`shifts?type=assignments`),
  assignShift: (data) => apiClient.post('shifts', data, { params: { type: 'assignments' } }),
  deleteAssignment: (id) => apiClient.delete(`shifts?type=assignments&id=${id}`)
};

export const adminApi = {
  getSummary: () => apiClient.get('admin'),
  getEmployees: () => apiClient.get(`admin?action=employees`),
  createEmployee: (data) => apiClient.post('admin', data, { params: { action: 'create-employee' } }),
  updateEmployee: (id, updates) => apiClient.post('admin', { id, updates }, { params: { action: 'update-employee' } }),
  resetPassword: (targetUserId, newPassword) => apiClient.post('admin', { targetUserId, newPassword }, { params: { action: 'reset-password' } })
};

export default apiClient;
