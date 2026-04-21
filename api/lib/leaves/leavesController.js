import { leavesService } from './leavesService.js';

export const leavesController = {
  async handle(req, res) {
    const { method, body, query } = req;
    const { userId, role } = query;

    try {
      if (method === 'GET') {
        const { targetUserId } = query;
        const leaves = await leavesService.fetchLeaves(role, userId, targetUserId);
        return res.status(200).json(leaves);
      }

      if (method === 'POST') {
        const leave = await leavesService.requestLeave(userId, body);
        return res.status(201).json(leave);
      }

      if (method === 'PATCH') {
        if (role !== 'admin') {
          return res.status(403).json({ error: 'Only admins can approve/reject leaves' });
        }
        const { leaveId, status } = body;
        const leave = await leavesService.updateLeaveStatus(leaveId, status);
        return res.status(200).json(leave);
      }

      if (method === 'DELETE') {
        if (role !== 'admin') {
          return res.status(403).json({ error: 'Only admins can delete requests' });
        }
        const { leaveId } = query;
        await leavesService.deleteRequest(leaveId);
        return res.status(200).json({ success: true });
      }

      res.status(405).json({ error: 'Method Not Allowed' });
    } catch (error) {
      console.error('Leaves Controller Error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};
