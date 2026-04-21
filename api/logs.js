import { logsController } from './lib/logs/logsController.js';

export default async function handler(req, res) {
  // Simple routing to the controller
  return await logsController.handle(req, res);
}
