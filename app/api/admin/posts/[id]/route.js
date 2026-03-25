import { supabase } from '@/app/utils/supabase';
import { NextResponse } from 'next/server';

// 校验管理员密码
const checkAuth = (request) => {
  const adminPassword = request.headers.get('x-admin-password');
  return adminPassword === process.env.ADMIN_PASSWORD;
};

// 更新文章（审核通过/拒绝、编辑、下架）
export async function PATCH(request, { params }) {
  try {
    if (!checkAuth(request)) {
      return NextResponse.json(
        { success: false, message: '无权限' },
        { status: 401 }
      );
    }

    const { id } = params;
    const body = await request.json();

    // 如果是发布，自动加发布时间
    if (body.status === 'published') {
      body.publish_date = new Date();
    }
    body.updated_at = new Date();

    const { error } = await supabase
      .from('posts')
      .update(body)
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: '操作成功！'
    });

  } catch (error) {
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

    const { id } = params;
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: '文章已删除' });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: '删除失败：' + error.message },
      { status: 500 }
    );
  }
}