import { NextResponse } from 'next/server';
import { supabase } from '@/app/utils/supabase';

const ADMIN_PASSWORD = 'lhz1234567890';

const getAdminPassword = (req) => req.headers.get('x-admin-password');

export async function GET(request) {
  try {
    const pwd = getAdminPassword(request);
    if (pwd !== ADMIN_PASSWORD) return NextResponse.json({ success: false }, { status: 403 });
    const { data, error } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ success: true, data });
  } catch (e) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const pwd = getAdminPassword(request);
    if (pwd !== ADMIN_PASSWORD) return NextResponse.json({ success: false }, { status: 403 });
    const { title, slug, content, excerpt, status } = await request.json();
    const { error } = await supabase.from('posts').insert([{ title, slug, content, excerpt: excerpt || content.slice(0,100), status, author_type: 'admin', author_name: '管理员' }]);
    if (error) throw error;
    return NextResponse.json({ success: true, message: '发布成功' });
  } catch (e) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const pwd = getAdminPassword(request);
    if (pwd !== ADMIN_PASSWORD) return NextResponse.json({ success: false }, { status: 403 });
    const { id, status } = await request.json();
    const { error } = await supabase.from('posts').update({ status }).eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true, message: '更新成功' });
  } catch (e) {
    return NextResponse.json({ success: false, message: e.message }, { status: 500 });
  }
}