import { NextResponse } from 'next/server';
import { supabase } from '@/app/utils/supabase';

// 🔐 管理员密码（仅管理员发布/编辑/删除需要）
const ADMIN_PASSWORD = 'lhz1234567890';

// ------------------------------
// 1. 获取文章列表（管理员可筛选，用户投稿不校验）
// ------------------------------
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const password = searchParams.get('password');
    const status = searchParams.get('status');

    // 只有传了密码才校验（管理员查看全部），不传密码也能看公开内容
    if (password && password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '无权限' }, { status: 403 });
    }

    let query = supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    // 支持按状态筛选（管理员用）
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

// ------------------------------
// 2. 核心：用户投稿（无权限校验）+ 管理员发布（需密码）
// ------------------------------
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      password,       // 仅管理员发布需要
      title,
      content,
      authorName,
      authorEmail,
      excerpt,
      isSubmission    // 标记是否是用户投稿
    } = body;

    // 基础校验：标题和内容必填
    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: '标题、内容不能为空' },
        { status: 400 }
      );
    }

    // ✅ 核心修复：用户投稿 → 完全跳过密码校验
    if (isSubmission) {
      // 生成唯一slug
      const slug = title
        .trim()
        .toLowerCase()
        .replace(/[\s\u4e00-\u9fa5]+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') +
        `-${Date.now().toString().slice(-4)}`;

      // 写入数据库（状态强制为pending，审核中）
      const { data, error } = await supabase.from('posts').insert([
        {
          title,
          slug,
          content,
          excerpt: excerpt || content.slice(0, 100),
          status: 'pending',       // 投稿默认审核中
          author_type: 'user',     // 标记为用户投稿
          author_name: authorName || '匿名用户',
          author_email: authorEmail || '',
          created_at: new Date(),
        },
      ]);

      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: '投稿成功！我们会尽快审核',
        data,
      });
    }

    // 🟢 管理员发布 → 才需要密码校验
    if (!password || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: '无权限发布' }, { status: 403 });
    }

    // 管理员发布逻辑（保留）
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[\s\u4e00-\u9fa5]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') +
      `-${Date.now().toString().slice(-4)}`;

    const { data, error } = await supabase.from('posts').insert([
      {
        title,
        slug,
        content,
        excerpt: excerpt || content.slice(0, 100),
        status: 'published',      // 管理员直接发布
        author_type: 'admin',
        author_name: authorName || '管理员',
        author_email: authorEmail || '',
        created_at: new Date(),
      },
    ]);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: '文章发布成功！',
      data,
    });
  } catch (error) {
    console.error('发布/投稿失败：', error);
    return NextResponse.json(
      { success: false, message: '操作失败：' + error.message },
      { status: 500 }
    );
  }
}

// ------------------------------
// 3. 编辑/审核文章（仅管理员可用）
// ------------------------------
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
      updated_at: new Date(),
    };

    // 审核状态变更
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
      message: status ? '审核状态已更新' : '文章已更新',
    });
  } catch (error) {
    console.error('更新失败：', error);
    return NextResponse.json(
      { success: false, message: '更新失败：' + error.message },
      { status: 500 }
    );
  }
}

// ------------------------------
// 4. 删除文章（仅管理员可用）
// ------------------------------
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