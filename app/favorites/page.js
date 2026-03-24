export default function Favorites() {
    // 模拟收藏数据
    const favorites = [
      { id: 1, title: "推荐书籍：《解忧杂货店》", type: "书籍" },
      { id: 2, title: "治愈系电影：《龙猫》", type: "电影" },
      { id: 3, title: "宝藏音乐：《起风了》", type: "音乐" },
    ];
  
    return (
      <main className="flex flex-col items-center justify-center px-6 h-full pt-20 pb-16">
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-center mb-10">
          我的收藏
        </h1>
        <div className="w-full max-w-2xl">
          <div className="space-y-4">
            {favorites.map((item) => (
              <div
                key={item.id}
                className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800"
              >
                <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full mb-2 inline-block">
                  {item.type}
                </span>
                <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mt-2">
                  {item.title}
                </h3>
              </div>
            ))}
          </div>
          {/* 新增收藏占位（后续可扩展表单） */}
          <div className="mt-10 bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
              新增收藏
            </h3>
            <input
              type="text"
              placeholder="输入收藏名称"
              className="w-full p-2 mb-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
            />
            <select
              className="w-full p-2 mb-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
            >
              <option value="书籍">书籍</option>
              <option value="电影">电影</option>
              <option value="音乐">音乐</option>
              <option value="其他">其他</option>
            </select>
            <button className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors">
              保存收藏
            </button>
          </div>
        </div>
      </main>
    );
  }