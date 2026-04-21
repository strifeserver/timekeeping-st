import { leavesModel } from './leavesModel.js';

export const leavesService = {
  async fetchLeaves(role, userId, targetUserId = null) {
    if (role === 'admin') {
      if (targetUserId) return await leavesModel.getLeavesByUserId(targetUserId);
      return await leavesModel.getAllLeaves();
    }
    return await leavesModel.getLeavesByUserId(userId);
  },

  async requestLeave(userId, leaveData) {
    return await leavesModel.createLeave({
      user_id: userId,
      ...leaveData,
      status: 'pending'
    });
  },

  async updateLeaveStatus(leaveId, status) {
    return await leavesModel.updateLeave(leaveId, { status });
  },

  async deleteRequest(leaveId) {
    return await leavesModel.deleteLeave(leaveId);
  }
};
