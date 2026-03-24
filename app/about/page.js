export default function About() {
    return (
      <main className="min-h-screen bg-white text-black dark:bg-black dark:text-white flex flex-col items-center justify-center px-6 py-12">
        {/* 标题 */}
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-center mb-8">
          关于我
        </h1>
                <div className="max-w-2xl text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
          <p className="mb-4">你好。</p>
          <p className="mb-4">
            这里是我的个人小站，用来记录日常思考、原创小说，以及生活里的点滴小事。
          </p>
          <p className="mb-4">
            喜欢文字、喜欢探索，希望这个小宇宙能留住一些属于自己的温度。
          </p>
          <p>
            如果你有想交流的内容，也可以通过私信/邮箱联系我～
          </p>
        </div>
  
        <a 
          href="/" 
          className="mt-10 text-sm underline text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
        >
          返回首页
        </a>
      </main>
    );
  }