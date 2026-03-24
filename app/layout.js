import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
// 1. 引入侧边栏组件（确保Sidebar.js在components文件夹下）
import Sidebar from "./components/Sidebar";
import { SpeedInsights } from '@vercel/speed-insights/next';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "昊喆的世界", // 把默认标题改成你的博客名
  description: "个人博客 - 记录思考、小说与日常",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="zh-CN" // 把语言改成中文，更适配你的博客
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* 2. 保留原有body样式，添加相对定位（让侧边栏fixed生效） */}
      <body className="bg-white text-black dark:bg-black dark:text-white transition-colors duration-300 relative min-h-screen">
        {/* 3. 先渲染侧边栏 */}
        <Sidebar />
        {/* 4. Navbar和主内容向右偏移，避免被侧边栏遮挡 */}
        <div className="ml-16 md:ml-64 transition-all duration-300">
          <Navbar />
          {/* 主内容区域 */}
          <main className="min-h-screen">
            {children}
          </main>
        </div>
        <SpeedInsights />
      </body>
    </html>
  );
}