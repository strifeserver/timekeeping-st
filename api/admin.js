import { adminController } from './lib/admin/adminController.js';

export default async function handler(req, res) {
  return await adminController.handle(req, res);
}
