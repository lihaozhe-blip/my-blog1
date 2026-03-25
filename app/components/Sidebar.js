'use client'
import { useState, useEffect } from 'react'

export default function Sidebar({ children }) {
  const [isOpen, setIsOpen] = useState(true)
  const [isMobile, setIsMobile] = useState(false)

  // 防抖监听，避免状态混乱
  useEffect(() => {
    let resizeTimer;
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (mobile) setIsOpen(false) // 移动端默认收起
    }
    
    checkMobile()
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(checkMobile, 200)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const menuItems = [
    { title: '首页', path: '/' },
    { title: '关于我', path: '/about' },
    { title: '博客', path: '/posts' },
    { title: '收藏', path: '/favorites' },
    { title: '留言', path: '/message' },
    { title: '投稿', path: '/submit' },
  ]

  return (
    <div className="flex min-h-screen w-full">
      {/* 移动端触发按钮 */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="fixed top-0 left-0 z-[9999] h-16 px-6 flex items-center justify-center bg-white dark:bg-black text-black dark:text-white text-2xl font-bold md:hidden"
        >
          昊喆
        </button>
      )}

      {/* 侧边栏主体 */}
      <div 
        className={`
          fixed top-0 left-0 h-full z-[9998]
          bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          ${!isMobile ? (isOpen ? 'w-64' : 'w-16') : (isOpen ? 'w-full translate-x-0' : '-translate-x-full')}
          ${isMobile ? 'shadow-2xl' : ''}
        `}
      >
        {/* PC端收放按钮 */}
        {!isMobile && (
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="absolute top-4 right-[-12px] z-30 w-6 h-12 rounded-full bg-white dark:bg-black border border-gray-200 dark:border-gray-800 flex items-center justify-center cursor-pointer"
          >
            <span className="text-black dark:text-white">{isOpen ? '←' : '→'}</span>
          </button>
        )}

        {/* 移动端关闭按钮 */}
        {isMobile && isOpen && (
          <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full flex items-center justify-center">
            <span className="text-black dark:text-white">✕</span>
          </button>
        )}

        {/* 菜单列表：移动端加逐行动画，PC端无动画 */}
        <div className="pt-16 px-4 h-full flex flex-col gap-2 overflow-y-auto">
          {menuItems.map((item, index) => (
            <a
              key={index}
              href={item.path}
              onClick={() => isMobile && setIsOpen(false)}
              className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              // 核心：仅移动端添加逐行动画，PC端无任何动画
              style={{
                // 动画基础属性：过渡效果
                transition: isMobile 
                  ? 'opacity 0.3s ease-out, transform 0.3s ease-out' 
                  : 'none',
                // 移动端展开时显示，收起时隐藏+上移
                opacity: isMobile ? (isOpen ? 1 : 0) : 1,
                transform: isMobile 
                  ? (isOpen ? 'translateY(0)' : 'translateY(-10px)') 
                  : 'translateY(0)',
                // 逐行动画延迟：第1个0.1s，第2个0.2s...依次递增
                transitionDelay: isMobile && isOpen ? `${index * 0.1}s` : '0s'
              }}
            >
              <span className="shrink-0 text-black dark:text-white">●</span>
              {/* 仅PC端收起时隐藏文字，展开时必显示；移动端永远显示 */}
              {(!isMobile && isOpen) || isMobile ? (
                <span className="text-lg text-black dark:text-white">{item.title}</span>
              ) : null}
            </a>
          ))}
        </div>
      </div>

      {/* 移动端蒙层 */}
      {isMobile && isOpen && (
        <div className="fixed inset-0 bg-black/60 z-[9997]" onClick={() => setIsOpen(false)} />
      )}

      {/* 主内容区 */}
      <main className={`flex-1 transition-all duration-300 ${isMobile ? 'ml-0 pt-16' : (isOpen ? 'ml-64' : 'ml-16')}`}>
        {children}
      </main>
    </div>
  )
}