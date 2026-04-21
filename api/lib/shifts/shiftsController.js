import { shiftsService } from './shiftsService.js';

export const shiftsController = {
  async handle(req, res) {
    const { method, body, query } = req;
    const { userId, role, type } = query;

    try {
      if (type === 'templates') {
        if (method === 'GET') {
          const templates = await shiftsService.fetchTemplates();
          return res.status(200).json(templates);
        }
        if (method === 'POST') {
          if (role !== 'admin') throw new Error('Unauthorized');
          const template = await shiftsService.createTemplate(body);
          return res.status(201).json(template);
        }
        if (method === 'PATCH') {
          if (role !== 'admin') throw new Error('Unauthorized');
          const template = await shiftsService.updateTemplate(query.id, body);
          return res.status(200).json(template);
        }
        if (method === 'DELETE') {
          if (role !== 'admin') throw new Error('Unauthorized');
          await shiftsService.deleteTemplate(query.id);
          return res.status(200).json({ success: true });
        }
      }

      if (type === 'assignments') {
        if (method === 'GET') {
          const assignments = await shiftsService.fetchAssignments(role, userId);
          return res.status(200).json(assignments);
        }
        if (method === 'POST') {
          if (role !== 'admin') throw new Error('Unauthorized');
          const assignment = await shiftsService.assignShiftToEmployee(body);
          return res.status(201).json(assignment);
        }
        if (method === 'DELETE') {
          if (role !== 'admin') throw new Error('Unauthorized');
          await shiftsService.removeAssignment(query.id);
          return res.status(200).json({ success: true });
        }
      }

      res.status(405).json({ error: 'Method Not Allowed or Missing Type' });
    } catch (error) {
      console.error('Shifts Controller Error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};
