export default function Navbar() {
    return (
      <nav className="w-full flex justify-between items-center px-6 py-4 fixed top-0 left-0 bg-white/70 backdrop-blur-md z-50">
        
        <div className="font-semibold">昊喆</div>
  
        <div className="flex gap-6 text-sm text-gray-600">
          <a href="/">首页</a>
          <a href="/posts">博客</a>
          <a href="/about">关于</a>
        </div>
  
      </nav>
    );
  }