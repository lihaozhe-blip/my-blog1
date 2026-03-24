```jsx
import { supabase } from '@/app/utils/supabase';
import { NextResponse } from 'next/server';
// 处理收藏 / 取消收藏请求（POST）
export async function POST(request) {
try {
const { postSlug, userId = 'guest' } = await request.json();
// 验证：文章 ID 不能为空
if (!postSlug) {
return NextResponse.json(
{success: false, message: ' 文章 ID 不能为空 '},
{ status: 400 }
);
}
// 先检查用户是否已收藏这篇文章
const { data: existingFavorite } = await supabase
.from('favorites')
.select('*')
.eq('post_slug', postSlug)
.eq('user_id', userId)
.single();
if (existingFavorite) {
// 已收藏：执行取消收藏（删除记录）
const { error } = await supabase
.from('favorites')
.delete()
.eq('id', existingFavorite.id);
if (error) throw error;
return NextResponse.json({
success: true,
message: ' 取消收藏成功 ',
isFavorited: false
});
} else {
// 未收藏：执行收藏（插入记录）
const { error } = await supabase
.from('favorites')
.insert({ post_slug: postSlug, user_id: userId });
if (error) throw error;
return NextResponse.json({
success: true,
message: ' 收藏成功 ',
isFavorited: true
});
}
} catch (error) {
console.error (' 收藏操作失败：', error);
return NextResponse.json(
{success: false, message: ' 服务器错误 '},
{ status: 500 }
);
}
}
// 处理获取用户收藏的请求（GET）
export async function GET(request) {
try {
const { searchParams } = new URL(request.url);
const userId = searchParams.get('userId')'guest';
const { data, error } = await supabase
.from('favorites')
.select('*')
.eq('user_id', userId);
if (error) throw error;
return NextResponse.json({ success: true, data });
} catch (error) {
return NextResponse.json(
{success: false, message: ' 获取收藏失败 '},
{ status: 500 }
);
}
}
```