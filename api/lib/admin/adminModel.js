import { supabase } from '../supabase.js';

export const adminModel = {
  async getTodayLogs() {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('time_logs')
      .select('*, profiles(full_name)')
      .gte('clock_in', `${today}T00:00:00`)
      .lte('clock_in', `${today}T23:59:59`)
      .order('clock_in', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getMonthlyStats() {
    // This is a bit more complex in Postgres, but we'll fetch all and process in service
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const { data, error } = await supabase
      .from('time_logs')
      .select('*, profiles(full_name)')
      .gte('clock_in', startOfMonth.toISOString())
      .order('clock_in', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getAllEmployees() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('full_name', { ascending: true });
    if (error) throw error;
    return data;
  },

  async createEmployeeProfile(id, fullName, email, role) {
    const { data, error } = await supabase
      .from('profiles')
      .insert({ id, full_name: fullName, email, role })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateEmployeeProfile(id, updates) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getCounts() {
    const { count: totalEmployees, error: err1 } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    const { count: pendingLeaves, error: err2 } = await supabase
      .from('leave_requests')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    if (err1) throw err1;
    if (err2) throw err2;

    return { totalEmployees: totalEmployees || 0, pendingLeaves: pendingLeaves || 0 };
  },

  async getRecentLogs(limit = 10) {
    const { data, error } = await supabase
      .from('time_logs')
      .select('*, profiles(full_name)')
      .order('clock_in', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
};
