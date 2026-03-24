export async function getSortedPostsData() {
    // 仅包含你的博客文件夹名（first-post）
    const postSlugs = ["first-post"];
    
    try {
      const allPostsData = await Promise.all(
        postSlugs.map(async (slug) => {
          // 容错：导入失败时返回空对象
          let postMetadata = {};
          try {
            const imported = await import(`../posts/${slug}/page.js`);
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