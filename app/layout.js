import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar"; // 引入侧边栏组件

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "昊喆的世界",
  description: "个人博客 - 记录思考、小说与日常",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-white text-black dark:bg-black dark:text-white transition-colors duration-300 min-h-screen m-0 p-0">
        {/* 核心改动：把Navbar和children都传给Sidebar组件 */}
        {/* Sidebar内部会自动处理PC/移动端的偏移和布局 */}
        <Sidebar>
          {/* Navbar放在Sidebar的主内容区里 */}
          <Navbar />
          {/* 主内容区域 */}
          <main className="min-h-screen px-4 py-6">
            {children}
          </main>
        </Sidebar>
      </body>
    </html>
  );
}