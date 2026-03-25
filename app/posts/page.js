'use client';
import { useState, useEffect } from 'react';
// 引入你的 Supabase 客户端（路径按你项目实际修改）
import { supabase } from '@/app/utils/supabase';

export default function Posts() {
  // ========== 状态管理 ==========
  // 文章列表（数据库 + 本地兼容）
  const [posts, setPosts] = useState([]);
  // 收藏列表
  const [favoritedSlugs, setFavoritedSlugs] = useState([]);
  // 双重加载状态：文章加载 / 收藏操作
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingFavorite, setLoadingFavorite] = useState(false);

  // ========== 1. 获取所有已发布文章（数据库 + 本地兼容） ==========
  const fetchPublishedPosts = async () => {
    try {
      setLoadingPosts(true);
      let allPosts = [];

      // ① 从 Supabase 读取【已发布】文章（核心：投稿/审核系统）
      const { data: dbPosts, error } = await supabase
        .from('posts')
        .select('slug, title, publish_date, excerpt, author_name')
        .eq('status', 'published')
        .order('publish_date', { ascending: false });

      if (!error && dbPosts) {
        const formattedDbPosts = dbPosts.map(post => ({
          slug: post.slug,
          title: post.title || '无标题',
          date: post.publish_date
            ? new Date(post.publish_date).toLocaleDateString('zh-CN')
            : '未知日期',
        }));
        allPosts = [...formattedDbPosts];
      }

      // ② 兼容本地旧文章（去重，避免重复）
      const localPosts = [
        { slug: 'first-post', title: '我的第一篇文章', date: '2026-03-24' }
      ];
      localPosts.forEach(local => {
        if (!allPosts.some(p => p.slug === local.slug)) {
          allPosts.push(local);
        }
      });

      setPosts(allPosts);
    } catch (err) {
      console.error('加载文章失败：', err);
      setPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  };

  // ========== 2. 获取收藏列表（原有逻辑不变） ==========
  const fetchFavorites = async () => {
    try {
      const res = await fetch(`/api/favorite?userId=guest`);
      const data = await res.json();
      if (data.success) {
        const slugs = data.data.map(item => item.post_slug);
        setFavoritedSlugs(slugs);
      }
    } catch (err) {
      console.error('获取收藏失败：', err);
    }
  };

  // ========== 3. 收藏/取消收藏（原有逻辑不变） ==========
  const handleFavoriteToggle = async (slug) => {
    setLoadingFavorite(true);
    try {
      const res = await fetch('/api/favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postSlug: slug, userId: 'guest' }),
      });
      const data = await res.json();

      if (data.success) {
        data.isFavorited
          ? setFavoritedSlugs(prev => [...prev, slug])
          : setFavoritedSlugs(prev => prev.filter(s => s !== slug));
        alert(data.message);
      } else {
        alert(data.message || '操作失败');
      }
    } catch (err) {
      alert('网络错误，收藏失败');
    } finally {
      setLoadingFavorite(false);
    }
  };

  // ========== 4. 页面初始化加载 ==========
  useEffect(() => {
    fetchPublishedPosts();
    fetchFavorites();
  }, []);

  // ========== 渲染 UI ==========
  return (
    <main className="min-h-screen px-6 py-20 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-10">全部文章</h1>

      {/* 文章加载中 */}
      {loadingPosts && (
        <div className="text-center py-10 text-gray-500">加载文章中...</div>
      )}

      {/* 无文章空状态 */}
      {!loadingPosts && posts.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p>暂无已发布的文章</p>
          <a href="/admin" className="text-blue-500 underline mt-2 block">
            前往后台发布文章
          </a>
        </div>
      )}

      {/* 文章列表 */}
      {!loadingPosts && posts.length > 0 && (
        <div className="space-y-6">
          {posts.map(post => {
            const isFavorited = favoritedSlugs.includes(post.slug);
            return (
              <div
                key={post.slug}
                className="flex justify-between items-center p-4 border border-gray-100 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
              >
                <a href={`/posts/${post.slug}`} className="flex-1">
                  <h2 className="text-xl font-medium">
                    {isFavorited && <span className="text-red-500 mr-2">★</span>}
                    {post.title}
                  </h2>
                  <p className="text-gray-500 text-sm mt-1">{post.date}</p>
                </a>

                {/* 收藏按钮 */}
                <button
                  onClick={() => handleFavoriteToggle(post.slug)}
                  disabled={loadingFavorite}
                  className={`ml-4 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    isFavorited
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-white'
                  } disabled:opacity-60`}
                >
                  {loadingFavorite ? '处理中...' : isFavorited ? '已收藏' : '收藏'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}