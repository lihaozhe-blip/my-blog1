import { NextResponse } from 'next/server';
import { supabase } from '@/app/utils/supabase';

// 管理员密码
const ADMIN_PASSWORD = 'lhz1234567890';

// 获取文章列表
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const password = searchParams.get('password');
    const status = searchParams.get('status');

    if (password && password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '无权限' }, { status: 403 });
    }

    let query = supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('获取文章失败：', error);
    return NextResponse.json(
      { success: false, message: '获取失败：' + error.message },
      { status: 500 }
    );
  }
}

// 用户投稿 + 管理员发布文章
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      password,
      title,
      content,
      authorName,
      authorEmail,
      excerpt,
      isSubmission
    } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: '标题、内容不能为空' },
        { status: 400 }
      );
    }

    // 生成唯一slug
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[\s\u4e00-\u9fa5]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') +
      `-${Date.now().toString().slice(-4)}`;

    // ==============================================
    // 用户投稿（无权限校验，直接提交审核）
    // ==============================================
    if (isSubmission) {
      const { error } = await supabase.from('posts').insert([{
        title,
        slug,
        content,
        excerpt: excerpt || content.slice(0, 100),
        status: 'pending',
        author_type: 'user',
        author_name: authorName || '匿名用户',
        author_email: authorEmail || '',
        created_at: new Date().toISOString()
      }]);

      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: '投稿成功！等待管理员审核'
      });
    }

    // ==============================================
    // 管理员发布（需要密码）
    // ==============================================
    if (!password || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '无权限' }, { status: 403 });
    }

    const { error } = await supabase.from('posts').insert([{
      title,
      slug,
      content,
      excerpt: excerpt || content.slice(0, 100),
      status: 'published',
      author_type: 'admin',
      author_name: authorName || '管理员',
      author_email: authorEmail || '',
      created_at: new Date().toISOString()
    }]);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: '文章发布成功！'
    });

  } catch (error) {
    console.error('投稿/发布失败：', error);
    return NextResponse.json(
      { success: false, message: '操作失败：' + error.message },
      { status: 500 }
    );
  }
}

// 编辑文章 + 审核文章
export async function PUT(request) {
  try {
    const { id, password, title, content, excerpt, status, review_reason } = await request.json();

    if (!password || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '无权限' }, { status: 403 });
    }
    if (!id) {
      return NextResponse.json({ success: false, message: '缺少文章ID' }, { status: 400 });
    }

    const updateData = {
      title,
      content,
      excerpt: excerpt || content?.slice(0, 100),
      updated_at: new Date().toISOString()
    };

    if (status) {
      updateData.status = status;
      updateData.review_reason = review_reason;
    }

    const { error } = await supabase
      .from('posts')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: status ? '审核完成' : '文章更新成功'
    });
  } catch (error) {
    console.error('更新失败：', error);
    return NextResponse.json(
      { success: false, message: '更新失败：' + error.message },
      { status: 500 }
    );
  }
}

// 删除文章
export async function DELETE(request) {
  try {
    const { id, password } = await request.json();

    if (!password || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '无权限' }, { status: 403 });
    }
    if (!id) {
      return NextResponse.json({ success: false, message: '缺少文章ID' }, { status: 400 });
    }

    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除失败：', error);
    return NextResponse.json(
      { success: false, message: '删除失败：' + error.message },
      { status: 500 }
    );
  }
}