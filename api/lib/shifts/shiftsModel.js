import { supabase } from '../supabase.js';

export const shiftsModel = {
  // --- Templates Management ---
  async getAllTemplates() {
    const { data, error } = await supabase
      .from('shift_templates')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data;
  },

  async createTemplate(templateData) {
    const { data, error } = await supabase
      .from('shift_templates')
      .insert([templateData])
      .select();
    if (error) throw error;
    return data[0];
  },

  async updateTemplate(id, templateData) {
    const { data, error } = await supabase
      .from('shift_templates')
      .update(templateData)
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  },

  async deleteTemplate(id) {
    const { error } = await supabase
      .from('shift_templates')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },

  // --- Assignments Management ---
  async getAllAssignments() {
    const { data, error } = await supabase
      .from('employee_shifts')
      .select('*, profiles(full_name), shift_templates(*)')
      .order('day_of_week', { ascending: true });
    if (error) throw error;
    return data;
  },

  async assignShift(assignmentData) {
    const { data, error } = await supabase
      .from('employee_shifts')
      .insert([assignmentData])
      .select();
    if (error) throw error;
    return data[0];
  },

  async removeAssignment(id) {
    const { error } = await supabase
      .from('employee_shifts')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },

  async getAssignmentsByUserId(userId) {
    const { data, error } = await supabase
      .from('employee_shifts')
      .select('*, shift_templates(*)')
      .eq('user_id', userId);
    if (error) throw error;
    return data;
  }
};
