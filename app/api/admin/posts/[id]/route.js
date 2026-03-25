import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { NextResponse } from 'next/server';

// 校验管理员密码
const checkAuth = (request) => {
  const adminPassword = request.headers.get('x-admin-password');
  return adminPassword === process.env.ADMIN_PASSWORD;
};

// 更新文章
export async function PATCH(request, { params }) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json(
        { success: false, message: '无权限' },
        { status: 401 }
      );
    }

    // ✅ Next.js 16 必须这样写
    const { id } = await params;

    const body = await request.json();

    // 自动发布时间
    if (body.status === 'published') {
      body.publish_date = new Date();
    }

    body.updated_at = new Date();

    const { error } = await supabaseAdmin
      .from('posts')
      .update(body)
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: '操作成功！'
    });

  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { success: false, message: '操作失败：' + error.message },
      { status: 500 }
    );
  }
}

// 删除文章
export async function DELETE(request, { params }) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json(
        { success: false, message: '无权限' },
        { status: 401 }
      );
    }

    // ✅ 同样要 await
    const { id } = await params;

    const { error } = await supabaseAdmin
      .from('posts')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: '文章已删除'
    });

  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { success: false, message: '删除失败：' + error.message },
      { status: 500 }
    );
  }
}