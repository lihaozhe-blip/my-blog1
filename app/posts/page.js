export default function Posts() {
    return (
      <main className="min-h-screen px-6 py-20 max-w-3xl mx-auto">
        
        <h1 className="text-3xl font-semibold mb-10">文章</h1>
  
        <div className="space-y-6">
          
          <a href="/posts/first-post" className="block">
            <h2 className="text-xl font-medium">我的第一篇文章</h2>
            <p className="text-gray-500 text-sm">2026-03-24</p>
          </a>
  
        </div>
  
      </main>
    );
  }