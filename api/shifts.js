import { shiftsController } from './lib/shifts/shiftsController.js';

export default async function handler(req, res) {
  return await shiftsController.handle(req, res);
}
