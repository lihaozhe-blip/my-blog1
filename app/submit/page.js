'use client'
import { useState } from 'react'

export default function SubmitPage() {
  const [formData, setFormData] = useState({
    title: '',
    authorName: '',
    authorEmail: '',
    excerpt: '',
    content: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()

      if (data.success) {
        setMessage(data.message)
        setFormData({ title: '', authorName: '', authorEmail: '', excerpt: '', content: '' })
      } else {
        setMessage(data.message)
      }
    } catch (err) {
      setMessage('投稿失败，请重试')
    } finally {
      setLoading(false)
    }
  }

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
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium">文章内容 *（支持Markdown格式）</label>
          <textarea
            required
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent min-h-[300px]"
            placeholder="在这里写你的文章内容，支持Markdown语法"
          />
        </div>

        {message && (
          <div className={`p-4 rounded-lg ${message.includes('成功') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-black text-white dark:bg-white dark:text-black rounded-lg font-medium hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          {loading ? '提交中...' : '提交投稿'}
        </button>
      </form>
    </div>
  )
}