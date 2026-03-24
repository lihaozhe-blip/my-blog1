// 唯一的文章元数据（供首页读取）
export const postMetadata = {
  title: "我的第一篇博客",
  date: "2026-03-24",
  excerpt: "搭建属于自己的网站，拥有了互联网里的专属空间，未来会在这里写小说、记录思考。",
  slug: "first-post",
};

// 博客文章组件（无需改动）
export default function Post() {
  return (
    <main className="min-h-screen px-6 py-20 max-w-2xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6">我的第一篇博客</h1>
      <p className="text-gray-500 mb-10">2026-03-24</p>
      <div className="space-y-6 text-lg leading-relaxed">
        <p>今天，我搭建了属于自己的网站。</p>
        <p>这种感觉很奇妙，就像在互联网里拥有了一块属于自己的空间。</p>
        <p>未来，我会在这里写小说，记录思考。</p>
      </div>
    </main>
  );
}