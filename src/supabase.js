import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ggjyiukugalhaktevgbi.supabase.co';
const supabaseAnonKey = 'sb_publishable_XMsP5DM33Btbuc3BZJwC7Q_Pcw0fFST';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const tableConfigs = [
  { key: 'rlm_leads', label: 'RLM Leads' },
  { key: 'bms_jobs', label: 'BMS Jobs' },
  { key: 'imports', label: 'Imports' },
  { key: 'manual_matches', label: 'Manual Matches' },
  { key: 'follow_up_notes', label: 'Follow-Up Notes' },
  { key: 'referral_tracking', label: 'Referral Tracking' },
  { key: 'marketing_spend', label: 'Marketing Spend' }
];
