'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/app/utils/supabase';
import { useParams } from 'next/navigation';

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);

  useEffect(() => {
    if (!slug) return;
    getPostBySlug();
  }, [slug]);

  // 按 slug 查询文章（你接口生成的是 slug，不是 id）
  async function getPostBySlug() {
    const { data } = await supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .single();
    setPost(data);
  }

  if (!post) return <div>加载中...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
      <p className="text-gray-500 mb-6">{post.excerpt}</p>
      <div className="whitespace-pre-wrap">{post.content}</div>
    </div>
  );
}