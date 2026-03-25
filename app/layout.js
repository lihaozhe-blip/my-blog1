// app/layout.js（服务端组件，无 use client）
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import BackButton from "./components/BackButton"; // 引入返回按钮组件

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ✅ metadata 可以正常导出（因为是服务端组件）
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
        <Sidebar>
          <Navbar />
          <main className="min-h-screen px-4 py-6">
            {/* 引入客户端组件（服务端组件可嵌套客户端组件） */}
            <BackButton />
            {children}
          </main>
        </Sidebar>
      </body>
    </html>
  );
}