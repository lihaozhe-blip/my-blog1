'use client'
import { useState, useEffect } from 'react'

export default function Sidebar({ children }) {
  // 控制侧边栏收放状态
  const [isOpen, setIsOpen] = useState(true)
  // 判断是否为移动端（屏幕<768px）
  const [isMobile, setIsMobile] = useState(false)

  // 监听屏幕尺寸，自动适配PC/移动端
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      // 移动端默认收起，PC端默认展开
      if (mobile) setIsOpen(false)
      else setIsOpen(true)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // 侧边栏菜单数据
  const menuItems = [
    { title: '首页', path: '/' },
    { title: '关于我', path: '/about' },
    { title: '博客', path: '/posts' },
    { title: '收藏', path: '/favorites' },
    { title: '留言', path: '/message' },
  ]

  return (
    <div className="flex min-h-screen w-full">
      {/* 移动端触发按钮：左上角「昊喆」，和你页面标题完全对应 */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="
            fixed top-0 left-0 z-[9999]
            h-16 px-6
            flex items-center justify-center
            bg-background text-foreground
            text-2xl font-bold
            cursor-pointer hover:opacity-80
            transition-opacity
            md:hidden
          "
        >
          昊喆
        </button>
      )}

      {/* 侧边栏主体 */}
      <div 
        className={`
          fixed top-0 left-0 h-full z-[9998]
          bg-background text-foreground border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          ${isMobile 
            ? (isOpen ? 'translate-x-0 w-full' : '-translate-x-full') 
            : (isOpen ? 'w-64' : 'w-16')
          }
          ${isMobile ? 'shadow-2xl' : ''}
        `}
      >
        {/* PC端收放箭头按钮（完全保留你原来的逻辑，移动端隐藏） */}
        {!isMobile && (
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
            <span className="text-foreground">
              {isOpen ? '←' : '→'}
            </span>
          </button>
        )}

        {/* 移动端关闭按钮（侧边栏打开时显示，方便收起） */}
        {isMobile && isOpen && (
          <button
            onClick={() => setIsOpen(false)}
            className="
              absolute top-4 right-4 z-30
              w-8 h-8 rounded-full
              flex items-center justify-center
              hover:bg-gray-100 dark:hover:bg-gray-800
              transition-colors
            "
          >
            ✕
          </button>
        )}

        {/* 侧边栏菜单内容：带逐行落下动画 */}
        <div className={`pt-16 px-4 h-full flex flex-col gap-2 overflow-y-auto ${isMobile ? 'pb-20' : ''}`}>
          {menuItems.map((item, index) => (
            <a
              key={index}
              href={item.path}
              className={`
                flex items-center gap-3 py-3 px-3
                rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800
                transition-all duration-300 ease-out
                // 核心：一栏一栏落下的动画，每个条目延迟0.1s依次执行
                ${isMobile && isOpen 
                  ? `opacity-100 translate-y-0 delay-${index * 100}` 
                  : `opacity-0 translate-y-[-10px]`
                }
                ${isMobile ? 'justify-start' : ''}
              `}
              onClick={() => isMobile && setIsOpen(false)} // 点击菜单自动收起
            >
              <span className="text-foreground shrink-0">●</span>
              {/* PC端收放切换文字，移动端始终显示 */}
              {(isOpen || isMobile) && (
                <span className="text-foreground text-lg">{item.title}</span>
              )}
            </a>
          ))}
        </div>
      </div>

      {/* 移动端蒙层：点击空白处收起菜单 */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-[9997]"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 主内容区：PC端适配侧边栏宽度，移动端加顶部内边距避免被「昊喆」按钮挡住 */}
      <main 
        className={`
          flex-1 transition-all duration-300
          ${isMobile ? 'ml-0 pt-16' : (isOpen ? 'ml-64' : 'ml-16')}
        `}
      >
        {children}
      </main>
    </div>
  )
}