'use client'
import { useState, useEffect } from 'react'

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [isAuth, setIsAuth] = useState(false)
  const [posts, setPosts] = useState([])
  const [activeTab, setActiveTab] = useState('pending') // pending待审核 / published已发布 / draft草稿
  const [showWriteModal, setShowWriteModal] = useState(false)
  const [writeForm, setWriteForm] = useState({ title: '', slug: '', excerpt: '', content: '' })
  const [message, setMessage] = useState('')

  // 密码登录
  const handleLogin = (e) => {
    e.preventDefault()
    localStorage.setItem('admin_password', password)
    setIsAuth(true)
    fetchPosts()
  }

  // 获取所有文章
  const fetchPosts = async () => {
    const pwd = localStorage.getItem('admin_password')
    if (!pwd) return

    try {
      const res = await fetch('/api/admin/posts', {
        headers: { 'x-admin-password': pwd }
      })
      const data = await res.json()
      if (data.success) setPosts(data.data)
      else setIsAuth(false)
    } catch (err) {
      console.error(err)
    }
  }

  // 审核操作
  const handleUpdateStatus = async (id, status) => {
    const pwd = localStorage.getItem('admin_password')
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': pwd
        },
        body: JSON.stringify({ status })
      })
      const data = await res.json()
      if (data.success) {
        alert(data.message)
        fetchPosts()
      } else {
        alert(data.message)
      }
    } catch (err) {
      alert('操作失败')
    }
  }

  // 发布/保存文章
  const handleSavePost = async (status) => {
    const pwd = localStorage.getItem('admin_password')
    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': pwd
        },
        body: JSON.stringify({ ...writeForm, status })
      })
      const data = await res.json()
      if (data.success) {
        setMessage(data.message)
        setShowWriteModal(false)
        setWriteForm({ title: '', slug: '', excerpt: '', content: '' })
        fetchPosts()
      } else {
        setMessage(data.message)
      }
    } catch (err) {
      setMessage('保存失败')
    }
  }

  // 自动生成slug
  const generateSlug = (title) => {
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[\s\u4e00-\u9fa5]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
    setWriteForm({ ...writeForm, slug })
  }

  // 初始化检查登录状态
  useEffect(() => {
    const pwd = localStorage.getItem('admin_password')
    if (pwd) {
      setPassword(pwd)
      setIsAuth(true)
      fetchPosts()
    }
  }, [])

  // 未登录显示登录页
  if (!isAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <h1 className="text-3xl font-bold mb-8 text-center">博主后台</h1>
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
            placeholder="请输入管理员密码"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-black text-white dark:bg-white dark:text-black rounded-lg font-medium"
          >
            进入后台
          </button>
        </form>
      </div>
    )
  }

  // 已登录显示后台
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">博主后台</h1>
        <button
          onClick={() => setShowWriteModal(true)}
          className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg"
        >
          写新文章
        </button>
      </div>

      {/* 标签切换 */}
      <div className="flex gap-4 border-b border-gray-200 dark:border-gray-800 mb-6">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-2 px-2 font-medium ${activeTab === 'pending' ? 'border-b-2 border-black dark:border-white' : 'text-gray-500'}`}
        >
          待审核投稿 ({posts.filter(p => p.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveTab('published')}
          className={`pb-2 px-2 font-medium ${activeTab === 'published' ? 'border-b-2 border-black dark:border-white' : 'text-gray-500'}`}
        >
          已发布文章
        </button>
        <button
          onClick={() => setActiveTab('draft')}
          className={`pb-2 px-2 font-medium ${activeTab === 'draft' ? 'border-b-2 border-black dark:border-white' : 'text-gray-500'}`}
        >
          我的草稿
        </button>
      </div>

      {/* 文章列表 */}
      <div className="flex flex-col gap-4">
        {posts
          .filter(post => post.status === activeTab)
          .map(post => (
            <div key={post.id} className="p-6 rounded-lg border border-gray-200 dark:border-gray-800">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold">{post.title}</h3>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  post.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  post.status === 'published' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {post.status === 'pending' ? '待审核' :
                   post.status === 'published' ? '已发布' : '草稿'}
                </span>
              </div>
              <p className="text-gray-500 dark:text-gray-400 mb-2">
                作者：{post.author_name} | 提交时间：{new Date(post.created_at).toLocaleDateString()}
              </p>
              <p className="mb-4 line-clamp-2">{post.excerpt || post.content.slice(0, 100)}</p>

              {/* 操作按钮 */}
              <div className="flex gap-3 flex-wrap">
                {post.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(post.id, 'published')}
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      通过并发布
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(post.id, 'rejected')}
                      className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      拒绝
                    </button>
                  </>
                )}
                {post.status === 'published' && (
                  <button
                    onClick={() => handleUpdateStatus(post.id, 'draft')}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    下架
                  </button>
                )}
                <a
                  href={`/posts/${post.slug}`}
                  target="_blank"
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  查看文章
                </a>
              </div>
            </div>
          ))}
        {posts.filter(post => post.status === activeTab).length === 0 && (
          <p className="text-center text-gray-500 py-10">暂无内容</p>
        )}
      </div>

      {/* 写文章弹窗 */}
      {showWriteModal && (
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-black w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">写新文章</h2>
              <button onClick={() => setShowWriteModal(false)}>✕</button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="font-medium">文章标题 *</label>
                <input
                  type="text"
                  required
                  value={writeForm.title}
                  onChange={(e) => {
                    setWriteForm({ ...writeForm, title: e.target.value })
                    generateSlug(e.target.value)
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-medium">文章路径（slug） *</label>
                <input
                  type="text"
                  required
                  value={writeForm.slug}
                  onChange={(e) => setWriteForm({ ...writeForm, slug: e.target.value })}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
                  placeholder="比如 my-first-post，访问地址 /posts/my-first-post"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-medium">文章摘要（选填）</label>
                <textarea
                  value={writeForm.excerpt}
                  onChange={(e) => setWriteForm({ ...writeForm, excerpt: e.target.value })}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-medium">文章内容 *（Markdown）</label>
                <textarea
                  required
                  value={writeForm.content}
                  onChange={(e) => setWriteForm({ ...writeForm, content: e.target.value })}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent min-h-[300px]"
                />
              </div>

              {message && (
                <div className={`p-3 rounded-lg ${message.includes('成功') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {message}
                </div>
              )}

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => handleSavePost('draft')}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg"
                >
                  保存草稿
                </button>
                <button
                  onClick={() => handleSavePost('published')}
                  className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg"
                >
                  直接发布
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}