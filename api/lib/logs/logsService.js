import { logsModel } from './logsModel.js';

export const logsService = {
  async fetchAllLogs(role, userId, targetUserId = null) {
    if (role === 'admin') {
      if (targetUserId) return await logsModel.getLogsByUserId(targetUserId);
      return await logsModel.getAllLogs();
    }
    return await logsModel.getLogsByUserId(userId);
  },

  async clockIn(userId) {
    // Check if there's already an active log (no clock_out)
    const logs = await logsModel.getLogsByUserId(userId);
    const activeLog = logs.find(log => !log.clock_out);
    if (activeLog) {
      throw new Error('User is already clocked in');
    }

    return await logsModel.createLog({
      user_id: userId,
      clock_in: new Date().toISOString(),
      status: 'approved' // Auto-logs are approved
    });
  },

  async clockOut(userId) {
    const logs = await logsModel.getLogsByUserId(userId);
    const activeLog = logs.find(log => !log.clock_out);
    if (!activeLog) {
      throw new Error('User is not clocked in');
    }

    return await logsModel.updateLog(activeLog.id, {
      clock_out: new Date().toISOString()
    });
  },

  async updateLog(logId, updateData, userRole) {
    // If not admin, changes should be 'pending'
    const finalUpdate = { ...updateData };
    if (userRole !== 'admin') {
      finalUpdate.status = 'pending';
    }
    return await logsModel.updateLog(logId, finalUpdate);
  }
};
