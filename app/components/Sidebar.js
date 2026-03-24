'use client' // 必须加，因为用到了React状态
import { useState } from 'react'

export default function Sidebar() {
  // 控制侧边栏收放状态
  const [isOpen, setIsOpen] = useState(true)

  // 侧边栏菜单数据（你可以自定义）
  const menuItems = [
    { title: '首页', path: '/' },
    { title: '关于我', path: '/about' },
    { title: '博客', path: '/posts' },
    { title: '收藏', path: '/favorites' },
    { title: '留言', path: '/message' },
  ]

  return (
    <div className="flex">
      {/* 侧边栏主体 */}
      <div 
        className={`
          fixed top-0 left-0 h-full z-20
          bg-background text-foreground border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          ${isOpen ? 'w-64' : 'w-16'} // 收放宽度
        `}
      >
        {/* 收放按钮 */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="
            absolute top-4 right-[-12px] z-30
            w-6 h-12 rounded-full
            bg-background border border-gray-200 dark:border-gray-800
            flex items-center justify-center
            cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800
            transition-colors
          "
        >
          {/* 箭头图标（收放切换） */}
          <span className="text-foreground">
            {isOpen ? '←' : '→'}
          </span>
        </button>

        {/* 侧边栏内容 */}
        <div className="pt-16 px-4 h-full flex flex-col gap-4">
          {menuItems.map((item, index) => (
            <a
              key={index}
              href={item.path}
              className="
                flex items-center gap-3 py-2 px-3
                rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800
                transition-colors
              "
            >
              {/* 简化图标（你可以替换成FontAwesome图标） */}
              <span className="text-foreground">●</span>
              {/* 收放时显示/隐藏文字 */}
              {isOpen && <span className="text-foreground">{item.title}</span>}
            </a>
          ))}
        </div>
      </div>

      {/* 主内容区偏移（避免侧边栏遮挡） */}
      <div className={`transition-all duration-300 ${isOpen ? 'ml-64' : 'ml-16'}`}></div>
    </div>
  )
}