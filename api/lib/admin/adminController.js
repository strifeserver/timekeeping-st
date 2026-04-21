import { adminService } from './adminService.js';

export const adminController = {
  async handle(req, res) {
    const { method, body, query } = req;
    const { role, action, userId } = query;

    console.log(`[AdminController] INCOMING: ${method} action=${action} role=${role} userId=${userId}`);

    if (role !== 'admin') {
      console.warn(`[AdminController] FORBIDDEN: User ${userId} with role ${role} tried to access ${action}`);
      return res.status(403).json({ error: 'Forbidden: Admin access only' });
    }

    try {
      if (method === 'GET') {
        if (action === 'employees') {
          console.log(`[AdminController] Fetching staff directory...`);
          const employees = await adminService.getEmployees();
          console.log(`[AdminController] Success: Found ${employees?.length || 0} users.`);
          return res.status(200).json(employees || []);
        }
        
        if (!action || action === 'summary') {
          const summary = await adminService.getDashboardSummary();
          return res.status(200).json(summary);
        }

        return res.status(400).json({ error: `Invalid action for GET: ${action}` });
      }

      if (method === 'POST') {
        if (action === 'create-employee') {
          const { email, password, fullName, userRole, initialShifts } = body;
          console.log(`[AdminController] Provisioning identity: ${fullName} (${userRole}) with ${initialShifts?.length || 0} shifts`);
          const profile = await adminService.createEmployee(email, password, fullName, userRole, initialShifts);
          return res.status(201).json(profile);
        }

        if (action === 'reset-password') {
          const { targetUserId, newPassword } = body;
          await adminService.resetPassword(targetUserId, newPassword);
          return res.status(200).json({ success: true });
        }

        if (action === 'update-employee') {
          const { id, updates } = body;
          const updated = await adminService.updateEmployee(id, updates);
          return res.status(200).json(updated);
        }

        return res.status(400).json({ error: `Invalid action for POST: ${action}` });
      }

      return res.status(405).json({ error: 'Method Not Allowed' });

    } catch (error) {
      console.error('[AdminController] SYSTEM ERROR:', error);
      if (!res.headersSent) {
        return res.status(500).json({ error: error.message });
      }
    }
  }
};
