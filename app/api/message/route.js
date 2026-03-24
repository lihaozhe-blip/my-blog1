import { supabase } from '@/app/utils/supabase';
import { NextResponse } from 'next/server';

// 处理前端提交留言的请求（POST）
export async function POST(request) {
  try {
    const { name, content } = await request.json();
    
    // 修复：添加 || 运算符，修正条件判断
    if (!name || !content) {
      return NextResponse.json(
        { success: false, message: '姓名和留言内容不能为空' },
        { status: 400 }
      );
    }

    // 规范写法：insert 传数组（Supabase推荐），避免单个对象潜在问题
    const { data, error } = await supabase
      .from('messages')
      .insert([{ name, content }]) // 加[]，规范写法
      .select();

    if (error) throw error; // 有错误就抛出

    // 返回成功结果
    return NextResponse.json({
      success: true,
      message: '留言提交成功！',
      data: data[0]
    });
  } catch (error) {
    // 修复：去掉console.error和括号之间的空格，方便查看错误日志
    console.error('留言提交失败：', error);
    return NextResponse.json(
      { success: false, message: '服务器错误：' + error.message }, // 新增错误信息，方便排查
      { status: 500 }
    );
  }
}

// 处理前端获取所有留言的请求（GET）
export async function GET() {
  try {
    // 修复：去掉order和括号之间的空格
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false }); // 最新留言在前

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: '获取留言失败：' + error.message }, // 新增错误信息
      { status: 500 }
    );
  }
}