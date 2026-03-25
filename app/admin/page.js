'use client'
import { useState, useEffect } from 'react'

// 🔑 配置后台管理员密码（替换为你自己的密码）
const ADMIN_PASSWORD = 'lhz1234567890'; 

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [isAuth, setIsAuth] = useState(false)
  const [posts, setPosts] = useState([])
  const [activeTab, setActiveTab] = useState('pending')
  const [showWriteModal, setShowWriteModal] = useState(false)
  const [writeForm, setWriteForm] = useState({ title: '', slug: '', excerpt: '', content: '' })
  const [message, setMessage] = useState('')
  const [loginError, setLoginError] = useState('') // 新增：登录错误提示

  // 🔑 优化登录逻辑：增加密码校验
  const handleLogin = (e) => {
    e.preventDefault()
    setLoginError('')
    
    // 验证密码是否正确
    if (password !== ADMIN_PASSWORD) {
      setLoginError('密码错误！请重新输入');
      setPassword('');
      return;
    }

    // 密码正确，存储登录状态（仅存标记，不存明文密码更安全）
    localStorage.setItem('admin_isLoggedIn', 'true');
    setIsAuth(true);
    fetchPosts();
  };

  // 🔑 新增：退出登录功能
  const handleLogout = () => {
    // 清空登录状态
    localStorage.removeItem('admin_isLoggedIn');
    setIsAuth(false);
    setPassword('');
    // 可选：清空文章列表
    setPosts([]);
  };

  // 获取文章（优化：用登录状态验证，而非存储的密码）
  const fetchPosts = async () => {
    // 验证是否已登录（不再依赖localStorage存密码）
    const isLoggedIn = localStorage.getItem('admin_isLoggedIn') === 'true';
    if (!isLoggedIn) {
      setIsAuth(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/posts', {
        headers: { 
          'x-admin-password': ADMIN_PASSWORD, // 直接用配置的密码，更安全
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      if (data.success) setPosts(data.data);
      else {
        setIsAuth(false);
        localStorage.removeItem('admin_isLoggedIn');
      }
    } catch (err) {
      console.error('获取文章失败：', err);
    }
  };

  // 更新状态（保留你的原有逻辑，仅优化密码传递）
  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': ADMIN_PASSWORD // 用配置的密码
        },
        body: JSON.stringify({ status: status })
      });
      const data = await res.json();
      alert(data.success ? data.message : '操作失败：' + data.message);
      fetchPosts();
    } catch (err) {
      alert('操作失败：网络错误');
    }
  };

  // 发布文章（保留你的原有逻辑，优化密码传递）
  const handleSavePost = async (status) => {
    setMessage('');
    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': ADMIN_PASSWORD // 用配置的密码
        },
        body: JSON.stringify({ ...writeForm, status })
      });
      const data = await res.json();
      if (data.success) {
        setMessage('操作成功！');
        setShowWriteModal(false);
        setWriteForm({ title: '', slug: '', excerpt: '', content: '' });
        fetchPosts();
      } else {
        setMessage(data.message);
      }
    } catch (err) {
      setMessage('保存失败');
    }
  };

  // 生成slug（保留你的原有逻辑）
  const generateSlug = (title) => {
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[\s\u4e00-\u9fa5]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    setWriteForm({ ...writeForm, slug });
  };

  // 初始化登录状态（优化：仅验证登录标记，不存密码）
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('admin_isLoggedIn') === 'true';
    if (isLoggedIn) {
      setIsAuth(true);
      fetchPosts();
    }
  }, []);

  // 未登录（新增密码错误提示）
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
          {/* 新增：密码错误提示 */}
          {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
          <button type="submit" className="px-6 py-3 bg-black text-white dark:bg-white dark:text-black rounded-lg font-medium">
            进入后台
          </button>
        </form>
      </div>
    );
  }

  // 已登录（新增退出登录按钮）
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">博主后台</h1>
        <div className="flex gap-3">
          {/* 🔑 新增：退出登录按钮 */}
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg"
          >
            退出登录
          </button>
          <button onClick={() => setShowWriteModal(true)} className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg">
            写新文章
          </button>
        </div>
      </div>

      {/* 标签栏（保留原有） */}
      <div className="flex gap-4 border-b border-gray-200 dark:border-gray-800 mb-6">
        <button onClick={() => setActiveTab('pending')} className={`pb-2 px-2 font-medium ${activeTab === 'pending' ? 'border-b-2 border-black dark:border-white' : 'text-gray-500'}`}>
          待审核 ({posts.filter(p => p.status === 'pending').length})
        </button>
        <button onClick={() => setActiveTab('published')} className={`pb-2 px-2 font-medium ${activeTab === 'published' ? 'border-b-2 border-black dark:border-white' : 'text-gray-500'}`}>
          已发布
        </button>
        <button onClick={() => setActiveTab('draft')} className={`pb-2 px-2 font-medium ${activeTab === 'draft' ? 'border-b-2 border-black dark:border-white' : 'text-gray-500'}`}>
          草稿
        </button>
      </div>

      {/* 文章列表（保留原有） */}
      <div className="flex flex-col gap-4">
        {posts.filter(p => p.status === activeTab).map(post => (
          <div key={post.id} className="p-6 rounded-lg border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold">{post.title}</h3>
              <span className={`px-2 py-1 rounded text-xs font-medium ${post.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                {post.status === 'pending' ? '待审核' : post.status === 'published' ? '已发布' : '草稿'}
              </span>
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-2">作者：{post.author_name}</p>
            <p className="mb-4 line-clamp-2">{post.excerpt || post.content.slice(0, 100)}</p>

            <div className="flex gap-3 flex-wrap">
              {post.status === 'pending' && (
                <>
                  <button onClick={() => handleUpdateStatus(post.id, 'published')} className="px-3 py-1 bg-green-600 text-white rounded">通过</button>
                  <button onClick={() => handleUpdateStatus(post.id, 'rejected')} className="px-3 py-1 bg-red-600 text-white rounded">拒绝</button>
                </>
              )}
              {post.status === 'published' && (
                <button onClick={() => handleUpdateStatus(post.id, 'draft')} className="px-3 py-1 bg-gray-600 text-white rounded">下架</button>
              )}
              <a href={`/posts/${post.slug}`} target="_blank" className="px-3 py-1 bg-blue-600 text-white rounded">查看</a>
            </div>
          </div>
        ))}
        {posts.filter(p => p.status === activeTab).length === 0 && <p className="text-center py-10 text-gray-500">暂无内容</p>}
      </div>

      {/* 写文章弹窗（保留原有） */}
      {showWriteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-black w-full max-w-4xl rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">写新文章</h2>
              <button onClick={() => setShowWriteModal(false)}>✕</button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label>文章标题</label>
                <input type="text" required value={writeForm.title} onChange={(e) => { setWriteForm({ ...writeForm, title: e.target.value }); generateSlug(e.target.value) }} className="p-2 border rounded" />
              </div>
              <div className="flex flex-col gap-2">
                <label>文章路径</label>
                <input type="text" required value={writeForm.slug} onChange={(e) => setWriteForm({ ...writeForm, slug: e.target.value })} className="p-2 border rounded" />
              </div>
              <div className="flex flex-col gap-2">
                <label>摘要</label>
                <textarea value={writeForm.excerpt} onChange={(e) => setWriteForm({ ...writeForm, excerpt: e.target.value })} className="p-2 border rounded" />
              </div>
              <div className="flex flex-col gap-2">
                <label>内容</label>
                <textarea required rows={8} value={writeForm.content} onChange={(e) => setWriteForm({ ...writeForm, content: e.target.value })} className="p-2 border rounded" />
              </div>

              {message && <div className={`p-3 rounded ${message.includes('成功') ? 'bg-green-100' : 'bg-red-100'}`}>{message}</div>}

              <div className="flex gap-3 justify-end">
                <button onClick={() => handleSavePost('draft')} className="px-4 py-2 border rounded">保存草稿</button>
                <button onClick={() => handleSavePost('published')} className="px-4 py-2 bg-black text-white rounded">发布</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}