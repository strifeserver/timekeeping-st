import { adminModel } from './adminModel.js';
import { shiftsModel } from '../shifts/shiftsModel.js';
import { supabase } from '../supabase.js';

export const adminService = {
  async getDashboardSummary() {
    const todayLogs = await adminModel.getTodayLogs();
    const { totalEmployees, pendingLeaves } = await adminModel.getCounts();
    const recentLogs = await adminModel.getRecentLogs(10);
    
    // Calculate Late Arrivals
    const allAssignments = await shiftsModel.getAllAssignments();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayDay = days[new Date().getDay()];
    
    let lateArrivals = 0;
    todayLogs.forEach(log => {
      const assignment = allAssignments.find(a => a.user_id === log.user_id && a.day_of_week === todayDay);
      if (assignment && assignment.shift_templates) {
        const clockIn = new Date(log.clock_in);
        const [h, m] = assignment.shift_templates.start_time.split(':').map(Number);
        const expected = new Date(clockIn);
        expected.setHours(h, m, 0, 0);
        
        if (clockIn > expected) {
          lateArrivals++;
        }
      }
    });

    return {
      stats: {
        totalEmployees,
        presentToday: todayLogs.length,
        lateArrivals,
        pendingLeaves
      },
      today: todayLogs,
      recent: recentLogs
    };
  },

  async getEmployees() {
    return await adminModel.getAllEmployees();
  },

  async createEmployee(email, password, fullName, role = 'employee', initialShifts = []) {
    // 1. Create Auth User
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName }
    });

    if (authError) throw authError;

    const userId = authData.user.id;

    // 2. Create Profile
    const profile = await adminModel.createEmployeeProfile(
      userId,
      fullName,
      email,
      role
    );

    // 3. Assign Initial Shifts
    if (Array.isArray(initialShifts) && initialShifts.length > 0) {
      console.log(`[AdminService] Assigning ${initialShifts.length} initial shifts to ${userId}`);
      for (const shift of initialShifts) {
        await shiftsModel.assignShift({
          user_id: userId,
          shift_id: shift.shift_id,
          day_of_week: shift.day_of_week
        });
      }
    }

    return profile;
  },

  async resetPassword(targetUserId, newPassword) {
    const { error } = await supabase.auth.admin.updateUserById(targetUserId, { password: newPassword });
    if (error) throw error;
    return { success: true };
  },

  async updateEmployee(id, updates) {
    return await adminModel.updateEmployeeProfile(id, updates);
  }
};
