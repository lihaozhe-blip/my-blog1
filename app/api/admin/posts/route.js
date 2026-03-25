import { supabase } from '@/app/utils/supabase';
import { NextResponse } from 'next/server';

// 校验管理员密码
const checkAuth = (request) => {
  const adminPassword = request.headers.get('x-admin-password');
  return adminPassword === process.env.ADMIN_PASSWORD;
};

// 获取所有文章（所有状态）
export async function GET(request) {
  try {
    // 校验密码
    if (!checkAuth(request)) {
      return NextResponse.json(
        { success: false, message: '无权限' },
        { status: 401 }
      );
    }

    // 按时间倒序获取所有文章
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, data });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: '获取失败：' + error.message },
      { status: 500 }
    );
  }
}

// 博主新建/保存文章
export async function POST(request) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json(
        { success: false, message: '无权限' },
        { status: 401 }
      );
    }

    const { title, slug, content, excerpt, status = 'draft' } = await request.json();

    if (!title || !slug || !content) {
      return NextResponse.json(
        { success: false, message: '标题、路径、内容不能为空' },
        { status: 400 }
      );
    }

    // 插入/更新文章
    const { error } = await supabase
      .from('posts')
      .insert([{
        title,
        slug,
        content,
        excerpt: excerpt || content.slice(0, 100),
        status,
        author_type: 'admin',
        author_name: '昊喆',
        publish_date: status === 'published' ? new Date() : null
      }]);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: status === 'published' ? '文章发布成功！' : '草稿保存成功！'
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: '保存失败：' + error.message },
      { status: 500 }
    );
  }
}