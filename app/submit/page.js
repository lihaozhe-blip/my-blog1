'use client'
import { useState, useEffect } from 'react';

export default function SubmitPage() {
  // 保留原有表单状态
  const [formData, setFormData] = useState({
    title: '',
    authorName: '',
    authorEmail: '',
    excerpt: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  // 扩展message状态：区分普通提示/审核状态
  const [message, setMessage] = useState({
    text: '',
    type: '' // 'success'(提交成功)/'error'(提交失败)/'pending'(审核中)/'approved'(通过)/'rejected'(不通过)
  });

  // 表单提交逻辑（核心修改：请求/api/posts + 传isSubmission）
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // 重置提示状态
    setMessage({ text: '', type: '' });

    try {
      // 🔴 核心修改1：请求地址从 /api/submit 改为 /api/posts
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // 🔴 核心修改2：新增 isSubmission: true，告诉接口是用户投稿
        body: JSON.stringify({
          ...formData,
          isSubmission: true
        })
      });
      const data = await res.json();

      if (data.success) {
        // 1. 提交成功：设置审核中状态
        setMessage({
          text: `✅ 投稿成功！我们会在1-3个工作日内审核，结果将发送至你的邮箱：${formData.authorEmail || '（未填写邮箱，请关注页面通知）'}`,
          type: 'pending' // 初始为审核中
        });
        
        // 清空表单
        setFormData({ title: '', authorName: '', authorEmail: '', excerpt: '', content: '' });

      } else {
        // 提交失败
        setMessage({
          text: data.message || '投稿失败，请检查表单后重试',
          type: 'error'
        });
      }
    } catch (err) {
      setMessage({
        text: '投稿失败，网络异常，请稍后重试',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // 【可选】实际项目中轮询获取审核状态（保留，需配合/api/review-status接口）
  useEffect(() => {
    if (message.type === 'pending' && formData.authorEmail) {
      // 每30秒查询一次审核状态
      const timer = setInterval(async () => {
        try {
          const res = await fetch(`/api/review-status?email=${formData.authorEmail}`);
          const data = await res.json();
          if (data.status) {
            if (data.status === 'published') { // 注意：后端状态是published，不是approved
              setMessage({
                text: `🎉 恭喜！你的投稿已审核通过，已发布至博客（结果已发送至：${formData.authorEmail}）`,
                type: 'approved'
              });
              clearInterval(timer); // 审核完成停止轮询
            } else if (data.status === 'rejected') {
              setMessage({
                text: `❌ 投稿审核未通过：${data.reason || '内容不符合平台规范'}，可修改后重新提交（原因已发送至：${formData.authorEmail}）`,
                type: 'rejected'
              });
              clearInterval(timer);
            }
          }
        } catch (err) {
          console.log('查询审核状态失败：', err);
        }
      }, 30000);

      return () => clearInterval(timer);
    }
  }, [message.type, formData.authorEmail]);

  // 重置表单（审核不通过时重新提交）
  const handleResetForm = () => {
    setMessage({ text: '', type: '' });
  };

  // 消息样式映射
  const getMessageStyle = () => {
    switch (message.type) {
      case 'success':
      case 'pending':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'error':
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
      default:
        return '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold mb-6">投稿</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        欢迎分享你的故事、思考与创作，审核通过后会在博客上线~
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="font-medium">文章标题 *</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
            placeholder="请输入文章标题"
            disabled={message.type === 'pending' || message.type === 'approved'} // 审核中/通过时禁用表单
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="font-medium">你的昵称 *</label>
            <input
              type="text"
              required
              value={formData.authorName}
              onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
              className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
              placeholder="怎么称呼你"
              disabled={message.type === 'pending' || message.type === 'approved'}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium">你的邮箱（选填）</label>
            <input
              type="email"
              value={formData.authorEmail}
              onChange={(e) => setFormData({ ...formData, authorEmail: e.target.value })}
              className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
              placeholder="审核结果会通知到邮箱"
              disabled={message.type === 'pending' || message.type === 'approved'}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium">文章摘要（选填）</label>
          <textarea
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent min-h-[80px]"
            placeholder="一句话介绍你的文章，首页会显示"
            disabled={message.type === 'pending' || message.type === 'approved'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium">文章内容 *（支持Markdown格式）</label>
          <textarea
            required
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="px-4 py-3 rounded-lg border border-gray-700 bg-transparent min-h-[300px]"
            placeholder="在这里写你的文章内容，支持Markdown语法"
            disabled={message.type === 'pending' || message.type === 'approved'}
          />
        </div>

        {/* 提示消息 + 审核状态 */}
        {message.text && (
          <div className={`p-4 rounded-lg ${getMessageStyle()}`}>
            {message.text}
            {/* 审核不通过时显示「重新提交」按钮 */}
            {message.type === 'rejected' && (
              <button
                type="button"
                onClick={handleResetForm}
                className="mt-2 px-3 py-1 text-sm border border-red-800 dark:border-red-200 rounded hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
              >
                修改后重新提交
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || message.type === 'pending' || message.type === 'approved'}
          className="px-6 py-3 bg-black text-white dark:bg-white dark:text-black rounded-lg font-medium hover:opacity-80 transition-opacity 0.2s ease disabled:opacity-50"
        >
          {loading ? '提交中...' : '提交投稿'}
        </button>
      </form>
    </div>
  );
}