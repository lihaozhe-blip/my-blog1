'use client'; // 必须加：开启客户端交互
import { useState, useEffect } from 'react';

export default function Posts() {
  // 1. 定义文章列表数据（可根据实际情况扩展）
  const posts = [
    {
      slug: 'first-post', // 和文章详情页的slug一致
      title: '我的第一篇文章',
      date: '2026-03-24'
    }
    // 后续新增文章直接往这里加即可，示例：
    // { slug: 'second-post', title: '我的第二篇文章', date: '2026-03-25' }
  ];

  // 2. 状态管理：收藏列表、加载状态
  const [favoritedSlugs, setFavoritedSlugs] = useState([]); // 已收藏的文章slug列表
  const [loading, setLoading] = useState(false); // 全局加载状态

  // 3. 页面加载时：获取所有收藏的文章slug
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const response = await fetch(`/api/favorite?userId=guest`);
        const result = await response.json();
        
        if (result.success) {
          // 提取已收藏文章的slug，存入状态
          const slugs = result.data.map(item => item.post_slug);
          setFavoritedSlugs(slugs);
        }
      } catch (error) {
        console.error('获取收藏列表失败：', error);
      }
    };

    fetchFavorites();
  }, []); // 仅页面加载时执行

  // 4. 处理单篇文章的收藏/取消收藏
  const handleFavoriteToggle = async (slug) => {
    setLoading(true);
    try {
      const response = await fetch('/api/favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postSlug: slug, userId: 'guest' })
      });

      const result = await response.json();
      if (result.success) {
        // 更新收藏列表状态
        if (result.isFavorited) {
          setFavoritedSlugs(prev => [...prev, slug]);
        } else {
          setFavoritedSlugs(prev => prev.filter(item => item !== slug));
        }
        alert(result.message);
      } else {
        alert(result.message || '操作失败');
      }
    } catch (error) {
      console.error('收藏操作失败：', error);
      alert('网络错误，操作失败');
    } finally {
      setLoading(false);
    }
  };

  // 5. 保留原有UI，新增收藏状态和按钮
  return (
    <main className="min-h-screen px-6 py-20 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-10">文章</h1>

      <div className="space-y-6">
        {posts.map(post => {
          // 判断当前文章是否被收藏
          const isFavorited = favoritedSlugs.includes(post.slug);
          
          return (
            <div 
              key={post.slug} 
              className="flex justify-between items-center p-4 border border-gray-100 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
            >
              {/* 原有文章标题和链接 */}
              <a href={`/posts/${post.slug}`} className="block flex-1">
                <h2 className="text-xl font-medium">
                  {/* 收藏状态标记：已收藏显示红色星星 */}
                  {isFavorited && <span className="text-red-500 mr-2">★</span>}
                  {post.title}
                </h2>
                <p className="text-gray-500 text-sm">{post.date}</p>
              </a>

              {/* 新增收藏/取消收藏按钮 */}
              <button
                onClick={() => handleFavoriteToggle(post.slug)}
                disabled={loading}
                className={`ml-4 px-3 py-1 rounded-lg text-sm transition-colors ${
                  isFavorited
                    ? 'bg-red-600 text-white hover:bg-red-700 dark:bg-red-700'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200'
                } disabled:opacity-70 disabled:cursor-not-allowed`}
              >
                {loading ? '处理中...' : (isFavorited ? '取消收藏' : '收藏')}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}