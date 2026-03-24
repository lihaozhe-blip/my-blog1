'use client'; // 必须加：开启客户端交互
import { useState, useEffect } from 'react';
import { supabase } from '@/app/utils/supabase'; // 引入Supabase工具函数

export default function Message() {
  // 1. 状态管理：表单数据、加载状态、提示信息、留言列表
  const [formData, setFormData] = useState({ name: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [messageTip, setMessageTip] = useState('');
  const [messages, setMessages] = useState([
    // 初始模拟数据（无真实数据时显示）
    {
      id: 1,
      name: "访客1",
      content: "你的博客很温暖，希望一直更新～",
      date: "2026-03-23",
    },
    {
      id: 2,
      name: "访客2",
      content: "期待你的新小说！",
      date: "2026-03-21",
    },
  ]);

  // 2. 页面加载时：从Supabase读取真实留言（替换模拟数据）
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false }); // 最新留言在前

        if (error) throw error;
        // 有真实数据则替换模拟数据，无则保留模拟数据
        if (data && data.length > 0) {
          // 格式化时间（Supabase的created_at转成YYYY-MM-DD）
          const formattedMessages = data.map(msg => ({
            id: msg.id,
            name: msg.name,
            content: msg.content,
            date: new Date(msg.created_at).toISOString().split('T')[0]
          }));
          setMessages(formattedMessages);
        }
      } catch (error) {
        console.error('获取留言失败：', error);
        setMessageTip('加载留言失败，显示示例数据');
      }
    };

    fetchMessages();
  }, []); // 仅页面加载时执行一次

  // 3. 处理输入框内容变化
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 4. 处理留言提交（核心：调用API存储到Supabase）
  const handleSubmit = async (e) => {
    e.preventDefault(); // 阻止页面刷新
    // 验证必填项
    if (!formData.name || !formData.content) {
      setMessageTip('昵称和留言内容不能为空！');
      return;
    }

    setLoading(true);
    setMessageTip('');

    try {
      // 调用留言API提交数据
      const response = await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      if (result.success) {
        setMessageTip('留言提交成功！');
        setFormData({ name: '', content: '' }); // 清空表单
        // 提交成功后重新加载留言列表（显示最新留言）
        const { data } = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false });
        
        const formattedMessages = data.map(msg => ({
          id: msg.id,
          name: msg.name,
          content: msg.content,
          date: new Date(msg.created_at).toISOString().split('T')[0]
        }));
        setMessages(formattedMessages);
      } else {
        setMessageTip(result.message || '提交失败，请重试');
      }
    } catch (error) {
      setMessageTip('网络错误，提交失败');
      console.error('提交留言报错：', error);
    } finally {
      setLoading(false); // 结束加载状态
    }
  };

  // 5. 保留你原有的UI结构，仅绑定交互逻辑
  return (
    <main className="flex flex-col items-center justify-center px-6 h-full pt-20 pb-16">
      <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-center mb-10">
        留言板
      </h1>
      <div className="w-full max-w-2xl">
        {/* 提示信息：成功绿色，失败红色 */}
        {messageTip && (
          <div className={`mb-6 p-3 rounded-lg text-center ${
            messageTip.includes('成功') 
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}>
            {messageTip}
          </div>
        )}

        {/* 留言列表（复用你的原有代码） */}
        <div className="mb-10 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium text-gray-900 dark:text-gray-100">
                  {msg.name}
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {msg.date}
                </span>
              </div>
              <p className="text-gray-700 dark:text-gray-300">
                {msg.content}
              </p>
            </div>
          ))}
        </div>

        {/* 留言表单（绑定交互逻辑，保留原有样式） */}
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
            留下你的话
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3"> {/* 绑定提交事件 */}
            <input
              type="text"
              name="name" // 绑定name属性
              value={formData.name} // 绑定值
              onChange={handleInputChange} // 绑定输入事件
              placeholder="你的昵称"
              className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
              disabled={loading} // 加载中禁用
            />
            <textarea
              name="content" // 绑定name属性
              value={formData.content} // 绑定值
              onChange={handleInputChange} // 绑定输入事件
              placeholder="想说的话..."
              rows={4}
              className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 resize-none"
              disabled={loading} // 加载中禁用
            ></textarea>
            <button 
              type="submit" // 表单提交按钮
              disabled={loading} // 加载中禁用
              className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              {loading ? '提交中...' : '提交留言'} {/* 加载中显示文字变化 */}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}