import { supabase } from './lib/supabase.js';

export default async function handler(req, res) {
  const { method, query } = req;
  const { userId } = query;

  try {
    if (method === 'GET') {
      if (!userId) return res.status(400).json({ error: 'Missing userId' });
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Profile not found' });
      return res.status(200).json(data);
    }

    if (method === 'POST') {
      const { fullName, email, password } = req.body;
      if (!userId) return res.status(400).json({ error: 'Missing userId' });
      
      const authUpdates = {};
      if (email) authUpdates.email = email;
      if (password) authUpdates.password = password;

      if (Object.keys(authUpdates).length > 0) {
        const { error: authError } = await supabase.auth.admin.updateUserById(userId, authUpdates);
        if (authError) throw authError;
      }

      const profileUpdates = {};
      if (fullName) profileUpdates.full_name = fullName;
      if (email) profileUpdates.email = email;

      if (Object.keys(profileUpdates).length > 0) {
        const { data, error: profileError } = await supabase
          .from('profiles')
          .update(profileUpdates)
          .eq('id', userId)
          .select()
          .single();
        if (profileError) throw profileError;
        return res.status(200).json(data);
      }
      return res.status(200).json({ message: 'No updates provided' });
    }
    res.status(405).json({ error: 'Method Not Allowed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
