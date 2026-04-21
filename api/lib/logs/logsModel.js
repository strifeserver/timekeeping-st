import { supabase } from '../supabase.js';

export const logsModel = {
  async getAllLogs() {
    const { data, error } = await supabase
      .from('time_logs')
      .select('*, profiles(full_name, role)')
      .order('clock_in', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getLogsByUserId(userId) {
    const { data, error } = await supabase
      .from('time_logs')
      .select('*')
      .eq('user_id', userId)
      .order('clock_in', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createLog(logData) {
    const { data, error } = await supabase
      .from('time_logs')
      .insert([logData])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateLog(id, updateData) {
    const { data, error } = await supabase
      .from('time_logs')
      .update(updateData)
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  }
};
