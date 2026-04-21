import { leavesController } from './lib/leaves/leavesController.js';

export default async function handler(req, res) {
  return await leavesController.handle(req, res);
}
