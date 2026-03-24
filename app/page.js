export default function Home() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col items-center justify-center px-6">
      
      <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-center">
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

    </main>
  );
}