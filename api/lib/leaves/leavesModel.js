import { supabase } from '../supabase.js';

export const leavesModel = {
  async getAllLeaves() {
    const { data, error } = await supabase
      .from('leave_requests')
      .select('*, profiles(full_name, role)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getLeavesByUserId(userId) {
    const { data, error } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createLeave(leaveData) {
    const { data, error } = await supabase
      .from('leave_requests')
      .insert([leaveData])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateLeave(id, updateData) {
    const { data, error } = await supabase
      .from('leave_requests')
      .update(updateData)
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  },

  async deleteLeave(id) {
    const { error } = await supabase
      .from('leave_requests')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  }
};
