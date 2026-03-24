'use client' // 必须加，因为用到了React状态
import { useState, useEffect } from 'react'

export default function Sidebar() {
  // 控制侧边栏收放状态
  const [isOpen, setIsOpen] = useState(true)
  // 新增：判断是否为移动端（屏幕宽度<768px）
  const [isMobile, setIsMobile] = useState(false)

  // 监听屏幕尺寸变化，自动适配移动端/PC端
  useEffect(() => {
    // 初始化判断
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      // 移动端默认收起侧边栏，避免遮挡屏幕
      if (mobile) setIsOpen(false)
      // PC端默认展开
      else setIsOpen(true)
    }

    checkMobile()
    // 监听窗口大小变化
    window.addEventListener('resize', checkMobile)
    // 组件卸载时移除监听
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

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
      {/* 移动端专属菜单按钮（仅手机显示） */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="
            fixed top-4 right-4 z-40
            w-12 h-12 rounded-full
            bg-background border border-gray-200 dark:border-gray-800
            flex items-center justify-center
            cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800
            transition-colors
            md:hidden // 平板/PC端隐藏
          "
        >
          <span className="text-foreground text-xl">☰</span>
        </button>
      )}

      {/* 侧边栏主体 */}
      <div 
        className={`
          fixed top-0 left-0 h-full z-30
          bg-background text-foreground border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          // 移动端适配：展开占80%屏幕宽度，收起隐藏；PC端保留原有宽度
          ${isMobile 
            ? (isOpen ? 'w-[80vw] translate-x-0' : '-translate-x-full') 
            : (isOpen ? 'w-64' : 'w-16')
          }
          // 移动端添加阴影，提升层级
          ${isMobile ? 'shadow-2xl' : ''}
        `}
      >
        {/* 收放按钮：仅PC端显示（移动端用右上角菜单按钮） */}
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
            {/* 箭头图标（收放切换） */}
            <span className="text-foreground">
              {isOpen ? '←' : '→'}
            </span>
          </button>
        )}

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
                // 移动端菜单文字始终显示
                ${isMobile ? 'justify-start' : ''}
              "
            >
              {/* 简化图标（你可以替换成FontAwesome图标） */}
              <span className="text-foreground">●</span>
              {/* 收放/移动端逻辑：移动端始终显示文字，PC端收放切换 */}
              {(isOpen || isMobile) && (
                <span className="text-foreground">{item.title}</span>
              )}
            </a>
          ))}
        </div>
      </div>

      {/* 主内容区偏移（避免侧边栏遮挡） */}
      <div 
        className={`
          transition-all duration-300
          // 移动端不需要偏移（侧边栏是抽屉式），PC端保留偏移
          ${isMobile ? 'ml-0' : (isOpen ? 'ml-64' : 'ml-16')}
          w-full // 移动端主内容区占满宽度
        `}
      ></div>
    </div>
  )
}