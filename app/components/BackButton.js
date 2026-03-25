// app/components/BackButton.js
'use client'; 
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const isHomePage = pathname === '/'; 

  // 首页不显示按钮
  if (isHomePage) return null; 

  return (
    // ✅ 核心：去掉fixed，改成嵌入页面流的按钮
    // ✅ 适配PC/移动端，跟着页面布局走，绝不乱跑
    <button
      onClick={() => router.back()}
      className="
        mb-8 mt-8          /* 和上下内容保持间距，不拥挤 */
        px-4 py-2          /* 舒适的点击区域 */
        text-base          /* 统一文字大小 */
        bg-white dark:bg-black 
        border border-gray-200 dark:border-gray-800 
        rounded-lg 
        shadow-sm 
        hover:bg-gray-100 dark:hover:bg-gray-800 
        transition-colors
        flex items-center gap-2 /* 图标+文字对齐 */
        w-fit              /* 宽度自适应内容，不占满 */
        ml-2 sm:ml-80       /* 轻微左间距，避开侧边栏 */
        z-10               /* 高于内容，不被遮挡 */
      "
    >
      {/* 静态箭头，不随布局变形 */}
      <span>←</span>
      <span>返回</span>
    </button>
  );
}