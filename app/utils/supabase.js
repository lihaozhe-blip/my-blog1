// 引入Supabase客户端创建函数
import { createClient } from '@supabase/supabase-js';

// 从环境变量读取Supabase配置（和Vercel/本地.env.local的变量名一致）
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 校验配置是否存在，不存在则抛出错误（方便排查）
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('请配置NEXT_PUBLIC_SUPABASE_URL和NEXT_PUBLIC_SUPABASE_ANON_KEY环境变量');
}

// 创建并导出supabase客户端（核心：必须有这行export！）
export const supabase = createClient(supabaseUrl, supabaseAnonKey);