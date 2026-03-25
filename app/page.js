import { supabase } from '@/app/utils/supabase'; // 确保Supabase路径正确

// 核心：统一获取文章数据（优先数据库，兼容本地文件）
async function getPosts() {
  // 1. 初始化文章列表
  let posts = [];

  // 2. 从Supabase读取已发布文章（投稿/审核系统核心）
  try {
    const { data: dbPosts, error } = await supabase
      .from('posts')
      .select('slug, title, publish_date, excerpt, author_name')
      .eq('status', 'published') // 仅显示审核通过/已发布的文章
      .order('publish_date', { ascending: false }); // 按发布时间倒序

    if (!error && dbPosts?.length) {
      posts = dbPosts.map(post => ({
        slug: post.slug,
        title: post.title || '无标题',
        date: post.publish_date 
          ? new Date(post.publish_date).toLocaleDateString('zh-CN', { 
              year: 'numeric', month: 'long', day: 'numeric' 
            }) 
          : '未知日期',
        excerpt: post.excerpt || post.content?.slice(0, 100) + '...' || '无摘要',
        author: post.author_name || '昊喆'
      }));
    }
  } catch (err) {
    console.error('读取数据库文章失败：', err);
  }

  // 3. 兼容读取本地文章（仅保留必要的，避免冗余）
  const localSlugs = ['first-post']; // 你原有本地文章的slug
  try {
    const localPosts = await Promise.all(
      localSlugs.map(async (slug) => {
        try {
          const { postMetadata } = await import(`./posts/${slug}/page.js`);
          // 去重：如果数据库已有该文章，跳过
          if (posts.some(p => p.slug === slug)) return null;
          
          return {
            slug,
            title: postMetadata.title || '无标题',
            date: postMetadata.date || new Date().toLocaleDateString('zh-CN', {
              year: 'numeric', month: 'long', day: 'numeric'
            }),
            excerpt: postMetadata.excerpt || '无摘要',
            author: '昊喆' // 本地文章默认作者
          };
        } catch (err) {
          console.error(`读取本地文章 ${slug} 失败：`, err);
          return null;
        }
      })
    );

    // 过滤掉null值，合并到文章列表
    const validLocalPosts = localPosts.filter(Boolean);
    if (validLocalPosts.length) {
      posts = [...posts, ...validLocalPosts];
    }
  } catch (err) {
    console.error('读取本地文章列表失败：', err);
  }

  // 4. 最终排序（确保时间最新的在最前）
  return posts.sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return dateB - dateA;
  });
}

// 首页组件（简洁化，聚焦核心体验）
export default async function Home() {
  const posts = await getPosts();

  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      {/* 头部英雄区（简洁大气） */}
      <section className="py-20 px-6 md:py-32 text-center">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
          昊喆的世界
        </h1>
        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">
          记录思考、小说与日常。一个属于自己的小宇宙。
        </p>
        {/* 核心入口按钮组（清晰明了） */}
        <div className="flex flex-wrap justify-center gap-4">
          <a 
            href="/posts" 
            className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-lg hover:opacity-90 transition-opacity"
          >
            进入博客
          </a>
          <a 
            href="/submit" 
            className="px-6 py-3 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            投稿分享
          </a>
          <a 
            href="/about" 
            className="px-6 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            关于我
          </a>
        </div>
      </section>

      {/* 最新文章区（适配投稿系统） */}
      <section className="px-6 py-12 max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-semibold text-center mb-12">
          最新文章
        </h2>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <article 
                key={idx}
                className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-800"
              >
                <div className="mb-3 flex justify-between items-center">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {post.date}
                  </span>
                  <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">
                    作者：{post.author}
                  </span>
                </div>
                <h3 className="text-xl font-medium mb-3 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <a href={`/posts/${post.slug}`}>{post.title}</a>
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                <a 
                  href={`/posts/${post.slug}`}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  阅读全文 →
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <p className="mb-4">暂无发布的文章</p>
            <a 
              href="/admin" 
              className="text-blue-600 dark:text-blue-400 underline"
            >
              点击这里发布你的第一篇文章
            </a>
          </div>
        )}

        {/* 查看更多按钮（仅当有文章时显示） */}
        {posts.length > 0 && (
          <div className="text-center mt-12">
            <a 
              href="/posts"
              className="px-6 py-3 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              查看更多文章
            </a>
          </div>
        )}
      </section>

      {/* 底部简单版权信息 */}
      <footer className="px-6 py-8 text-center text-gray-500 dark:text-gray-400 text-sm">
        © {new Date().getFullYear()} 昊喆的世界 · 保留所有权利
      </footer>
    </main>
  );
}