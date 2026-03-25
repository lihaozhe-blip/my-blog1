import { supabase } from '@/app/utils/supabase';
import { NextResponse } from 'next/server';

// 用户提交投稿
export async function POST(request) {
  try {
    const { title, content, authorName, authorEmail, excerpt } = await request.json();

    // 校验必填项
    if (!title || !content || !authorName) {
      return NextResponse.json(
        { success: false, message: '标题、内容、昵称不能为空' },
        { status: 400 }
      );
    }

    // 自动生成slug（把标题转成拼音/英文，比如“我的第一篇投稿”转成 wo-de-di-yi-pian-tou-gao）
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[\s\u4e00-\u9fa5]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      + `-${Date.now().toString().slice(-4)}`; // 加随机尾号避免重复

    // 插入数据库，状态设为待审核
    const { error } = await supabase
      .from('posts')
      .insert([{
        title,
        slug,
        content,
        excerpt: excerpt || content.slice(0, 100),
        status: 'pending',
        author_type: 'guest',
        author_name: authorName,
        author_email: authorEmail
      }]);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: '投稿成功！我们会尽快审核，通过后会在博客上线~'
    });

  } catch (error) {
    console.error('投稿失败：', error);
    return NextResponse.json(
      { success: false, message: '投稿失败：' + error.message },
      { status: 500 }
    );
  }
}