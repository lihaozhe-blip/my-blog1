'use client'
import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export default function Sidebar({ children }) {
  const [isOpen, setIsOpen] = useState(false) // PC端默认收起
  const [isMobile, setIsMobile] = useState(false)
  const pathname = usePathname()
  const sidebarRef = useRef(null) // 侧边栏DOM引用

  // 回到首页自动关闭侧边栏
  useEffect(() => {
    if (pathname === '/') {
      setIsOpen(false)
    }
  }, [pathname])

  // 防抖监听屏幕尺寸
  useEffect(() => {
    let resizeTimer;
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (mobile) setIsOpen(false) // 移动端默认完全收起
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

  // PC端 hover 逻辑：鼠标进入展开，离开收起
  useEffect(() => {
    if (isMobile) return // 移动端不生效

    const handleMouseEnter = () => setIsOpen(true)
    const handleMouseLeave = () => setIsOpen(false)
    
    const sidebar = sidebarRef.current
    if (sidebar) {
      sidebar.addEventListener('mouseenter', handleMouseEnter)
      sidebar.addEventListener('mouseleave', handleMouseLeave)
    }

    return () => {
      if (sidebar) {
        sidebar.removeEventListener('mouseenter', handleMouseEnter)
        sidebar.removeEventListener('mouseleave', handleMouseLeave)
      }
    }
  }, [isMobile])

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
      {/* 移动端汉堡图标触发按钮 */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="fixed top-0 left-0 z-[9999] h-16 w-16 flex items-center justify-center bg-white dark:bg-black text-black dark:text-white text-2xl md:hidden"
          aria-label="打开/关闭侧边栏"
        >
          <span className="block relative w-6 h-6">
            <span className="absolute top-1 left-0 w-full h-0.5 bg-current rounded transition-all"></span>
            <span className="absolute top-3 left-0 w-full h-0.5 bg-current rounded transition-all"></span>
            <span className="absolute top-5 left-0 w-full h-0.5 bg-current rounded transition-all"></span>
          </span>
        </button>
      )}

      {/* 侧边栏主体 */}
      <div 
        ref={sidebarRef}
        className={`
          fixed top-0 left-0 h-full z-[9998]
          bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          ${!isMobile ? (isOpen ? 'w-64' : 'w-16') : (isOpen ? 'w-full translate-x-0' : '-translate-x-full')}
          ${isMobile ? 'shadow-2xl' : 'hover:shadow-md'}
        `}
      >
        {/* 移动端关闭按钮 */}
        {isMobile && isOpen && (
          <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full flex items-center justify-center">
            <span className="text-black dark:text-white">✕</span>
          </button>
        )}

        {/* 菜单列表（核心修复：移除行内注释+统一transition样式） */}
        <div className="pt-16 px-4 h-full flex flex-col gap-2 overflow-y-auto">
          {menuItems.map((item, index) => (
            <a
              key={index}
              href={item.path}
              onClick={() => {
                isMobile && setIsOpen(false)
                if (item.path === '/') setIsOpen(false)
              }}
              className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              style={{
                // 完全移除transition简写，改用完整非简写属性，避免和delay冲突
                transitionProperty: isMobile ? 'opacity, transform' : 'none',
                transitionDuration: isMobile ? '0.3s' : '0s',
                transitionTimingFunction: isMobile ? 'ease-out' : 'linear',
                transitionDelay: isMobile && isOpen ? `${index * 0.1}s` : '0s',
                // 动画核心属性
                opacity: isMobile ? (isOpen ? 1 : 0) : 1,
                transform: isMobile ? (isOpen ? 'translateY(0)' : 'translateY(-10px)') : 'translateY(0)'
              }}
            >
              <span className="shrink-0 text-black dark:text-white">●</span>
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