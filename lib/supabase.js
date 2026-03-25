import { createClient } from '@supabase/supabase-js';

// 从环境变量读取（推荐方式）
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('请配置Supabase环境变量');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);