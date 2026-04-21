import { logsService } from './logsService.js';

export const logsController = {
  async handle(req, res) {
    const { method, body, query } = req;
    const { userId, role } = query; 

    console.log(`[LogsController] ${method} request for userId: ${userId}, role: ${role}`);
    console.log(`[LogsController] Body:`, JSON.stringify(body));

    try {
      if (method === 'GET') {
        const { targetUserId } = query;
        const logs = await logsService.fetchAllLogs(role, userId, targetUserId);
        return res.status(200).json(logs);
      }

      if (method === 'POST') {
        const { action } = body;
        if (action === 'clock-in') {
          const log = await logsService.clockIn(userId);
          return res.status(201).json(log);
        }
        if (action === 'clock-out') {
          const log = await logsService.clockOut(userId);
          return res.status(200).json(log);
        }
      }

      if (method === 'PATCH') {
        const { logId, updates } = body;
        const log = await logsService.updateLog(logId, updates, role);
        return res.status(200).json(log);
      }

      res.status(405).json({ error: 'Method Not Allowed' });
    } catch (error) {
      console.error('Logs Controller Error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};
