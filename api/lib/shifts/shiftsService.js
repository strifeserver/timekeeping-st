import { shiftsModel } from './shiftsModel.js';

export const shiftsService = {
  // --- Templates ---
  async fetchTemplates() {
    return await shiftsModel.getAllTemplates();
  },

  async createTemplate(data) {
    return await shiftsModel.createTemplate(data);
  },

  async updateTemplate(id, data) {
    return await shiftsModel.updateTemplate(id, data);
  },

  async deleteTemplate(id) {
    return await shiftsModel.deleteTemplate(id);
  },

  // --- Assignments ---
  async fetchAssignments(role, userId) {
    if (role === 'admin') {
      return await shiftsModel.getAllAssignments();
    }
    return await shiftsModel.getAssignmentsByUserId(userId);
  },

  async assignShiftToEmployee(data) {
    return await shiftsModel.assignShift(data);
  },

  async removeAssignment(id) {
    return await shiftsModel.removeAssignment(id);
  }
};
