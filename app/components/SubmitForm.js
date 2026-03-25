'use client'
import { useState } from 'react'

export default function SubmitForm() {
  // 表单数据状态
  const [formData, setFormData] = useState({
    title: '', // 投稿标题
    content: '', // 投稿内容
    email: '', // 联系邮箱
    author: '' // 作者名称
  })

  // 交互状态：loading/提交成功/审核状态
  const [status, setStatus] = useState({
    loading: false, // 提交中
    success: false, // 提交成功
    error: '', // 提交失败提示
    reviewStatus: '' // 审核状态：''(未提交)/'pending'(审核中)/'approved'(通过)/'rejected'(不通过)
  })

  // 表单输入变更处理
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // 模拟表单提交（实际项目替换为真实接口请求）
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // 简单表单验证
    if (!formData.title || !formData.content || !formData.email) {
      setStatus(prev => ({ ...prev, error: '标题、内容、邮箱不能为空！' }))
      return
    }

    // 提交中状态
    setStatus(prev => ({ 
      ...prev, 
      loading: true, 
      error: '', 
      success: false 
    }))

    try {
      // 模拟接口请求（2秒后返回成功）
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // 提交成功：设置审核中状态
      setStatus(prev => ({
        ...prev,
        loading: false,
        success: true,
        reviewStatus: 'pending' // 提交后默认审核中
      }))

      // 模拟5秒后返回审核结果（实际从后端获取）
      setTimeout(() => {
        // 随机模拟审核通过/不通过（实际项目从接口获取）
        const isApproved = Math.random() > 0.5
        setStatus(prev => ({
          ...prev,
          reviewStatus: isApproved ? 'approved' : 'rejected'
        }))
      }, 5000)

      // 清空表单（可选）
      setFormData({ title: '', content: '', email: '', author: '' })

    } catch (err) {
      // 提交失败
      setStatus(prev => ({
        ...prev,
        loading: false,
        error: '提交失败，请稍后重试！',
        success: false
      }))
    }
  }

  // 审核状态文案/样式映射
  const getReviewStatusConfig = () => {
    switch (status.reviewStatus) {
      case 'pending':
        return { text: '✅ 投稿已提交，审核中（我们会通过邮箱通知结果）', className: 'text-blue-600 bg-blue-50' }
      case 'approved':
        return { text: '🎉 审核通过！你的投稿已发布，请注意查收邮件', className: 'text-green-600 bg-green-50' }
      case 'rejected':
        return { text: '❌ 审核未通过：内容不符合要求（具体原因已发送至你的邮箱）', className: 'text-red-600 bg-red-50' }
      default:
        return { text: '', className: '' }
    }
  }

  const reviewConfig = getReviewStatusConfig()

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-gray-900 rounded-lg shadow-md mt-8">
      <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">文章投稿</h2>

      {/* 错误提示 */}
      {status.error && (
        <div className="mb-4 p-3 text-red-600 bg-red-50 rounded-lg">
          {status.error}
        </div>
      )}

      {/* 提交成功 + 审核状态提示 */}
      {status.success && (
        <div className={`mb-4 p-3 rounded-lg ${reviewConfig.className}`}>
          {reviewConfig.text}
        </div>
      )}

      {/* 表单区域（未提交/提交失败时显示） */}
      {!status.success || status.error ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1">
              投稿标题
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              disabled={status.loading}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-black dark:text-white"
              placeholder="请输入投稿标题"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1">
              作者名称
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleInputChange}
              disabled={status.loading}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-black dark:text-white"
              placeholder="请输入你的名称/笔名"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1">
              联系邮箱（用于通知审核结果）
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={status.loading}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-black dark:text-white"
              placeholder="请输入你的邮箱地址"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1">
              投稿内容
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              disabled={status.loading}
              rows={8}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-black dark:text-white"
              placeholder="请输入投稿内容（支持markdown格式）"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={status.loading}
            className="w-full px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {status.loading ? '提交中...' : '提交投稿'}
          </button>
        </form>
      ) : null}

      {/* 重新提交按钮（审核不通过时显示） */}
      {status.reviewStatus === 'rejected' && (
        <button
          onClick={() => setStatus(prev => ({ ...prev, success: false, reviewStatus: '' }))}
          className="mt-4 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          修改后重新提交
        </button>
      )}
    </div>
  )
}