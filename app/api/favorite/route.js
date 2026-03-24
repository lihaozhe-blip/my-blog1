import { supabase } from '@/app/utils/supabase';
import { NextResponse } from 'next/server';

// 处理收藏 / 取消收藏请求（POST）
export async function POST(request) {
  try {
    const { postSlug, userId = 'guest' } = await request.json();

    // 验证：文章slug不能为空
    if (!postSlug) {
      return NextResponse.json(
        { success: false, message: '文章ID不能为空' },
        { status: 400 }
      );
    }

    // 修复：处理single()查询不到数据的异常（用try/catch包裹）
    let existingFavorite = null;
    try {
      const { data } = await supabase
        .from('favorites')
        .select('*')
        .eq('post_slug', postSlug)
        .eq('user_id', userId)
        .single();
      existingFavorite = data;
    } catch (err) {
      // 查询不到数据时，不抛出错误，仅将existingFavorite设为null
      if (err.code !== 'PGRST116') throw err; // 非“无数据”错误才抛出
    }

    if (existingFavorite) {
      // 已收藏：执行取消收藏（删除记录）
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', existingFavorite.id);
      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: '取消收藏成功',
        isFavorited: false
      });
    } else {
      // 未收藏：执行收藏（插入记录，Supabase推荐传数组）
      const { error } = await supabase
        .from('favorites')
        .insert([{ post_slug: postSlug, user_id: userId }]); // 加[]，规范写法
      if (error) throw error;

      return NextResponse.json({
        success: true,
        message: '收藏成功',
        isFavorited: true
      });
    }
  } catch (error) {
    // 修复：去掉console.error和括号之间的空格，新增具体错误信息
    console.error('收藏操作失败：', error);
    return NextResponse.json(
      { success: false, message: '服务器错误：' + error.message },
      { status: 500 }
    );
  }
}

// 处理获取用户收藏的请求（GET）
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    // 修复：添加||运算符，补全默认值逻辑
    const userId = searchParams.get('userId') || 'guest';

    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: '获取收藏失败：' + error.message },
      { status: 500 }
    );
  }
}