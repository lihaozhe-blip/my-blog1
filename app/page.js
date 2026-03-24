// 直接把读取文章的函数写在首页，避免路径问题
async function getSortedPostsData() {
  // 仅包含你的博客文件夹名（first-post）
  const postSlugs = ["first-post"];
  
  try {
    const allPostsData = await Promise.all(
      postSlugs.map(async (slug) => {
        // 容错：导入失败时返回空对象
        let postMetadata = {};
        try {
          const imported = await import(`./posts/${slug}/page.js`);
          postMetadata = imported.postMetadata || {};
        } catch (e) {
          console.error(`读取文章 ${slug} 失败：`, e);
          postMetadata = { title: "加载失败", date: "", excerpt: "", slug };
        }
        return {
          slug,
          ...postMetadata,
        };
      })
    );

    // 按日期倒序排序
    return allPostsData.sort((a, b) => {
      if (a.date < b.date) return 1;
      else return -1;
    });
  } catch (error) {
    console.error("读取文章列表失败：", error);
    return []; // 失败时返回空数组，避免页面崩溃
  }
}

// 首页异步组件
export default async function Home() {
  // 读取你的博客文章元数据
  let blogPosts = [];
  try {
    blogPosts = await getSortedPostsData() || [];
  } catch (error) {
    console.error("读取文章失败：", error);
    blogPosts = [];
  }

  return (
    <main className="flex flex-col items-center justify-center px-6 h-full pt-20 pb-16">
      {/* 原有首页内容 */}
      <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-center animate-fadeIn">
        昊喆的世界
      </h1>

      <p className="mt-6 text-lg text-gray-500 dark:text-gray-400 text-center max-w-xl">
        记录思考、小说与日常。一个属于自己的小宇宙。
      </p>

      <div className="mt-10 flex gap-6">
        <a href="/posts" className="text-sm underline">
          进入博客
        </a>
        <a href="/about" className="text-sm underline">
          关于我
        </a>
      </div>

      {/* 动态文章预览 */}
      <section className="mt-20 w-full max-w-4xl">
        <h2 className="text-3xl font-semibold text-center mb-10 text-gray-800 dark:text-gray-200">
          最新文章
        </h2>
        
        {blogPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post, index) => (
              <article
                key={index}
                className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-800"
              >
                <h3 className="text-xl font-medium mb-2 text-gray-900 dark:text-gray-100">
                  {post?.title || "无标题"} 
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {post?.date || "未知日期"} 
                </p>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  {post?.excerpt || "无摘要"} 
                </p>
                <a
                  href={`/posts/${post?.slug || ""}`} 
                  className="text-sm text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-300"
                >
                  阅读全文 →
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 py-10">
            暂无博客文章，快去发布你的第一篇文章吧～
          </div>
        )}

        <div className="text-center mt-10">
          <a
            href="/posts"
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            查看更多文章
          </a>
        </div>
      </section>
    </main>
  );
}