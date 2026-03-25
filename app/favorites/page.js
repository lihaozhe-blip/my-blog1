'use client';
import { useState, useEffect } from 'react';
// 导入Supabase客户端（确保你已配置好lib/supabase.js）
import { supabase } from '@/lib/supabase';

export default function Favorites() {
  // 1. 状态管理（替换模拟数据）
  const [favorites, setFavorites] = useState([]); // 从Supabase加载的收藏数据
  const [loading, setLoading] = useState(true);    // 加载状态
  const [error, setError] = useState(null);        // 错误信息

  // 2. 新增收藏的表单状态（保留原有输入/选择逻辑）
  const [newTitle, setNewTitle] = useState('');    // 收藏名称
  const [newType, setNewType] = useState('书籍');  // 收藏类型（默认选书籍）

  // 3. 从Supabase加载收藏数据
  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      // 从Supabase的favorites表获取数据，按创建时间倒序
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      // 适配原有数据结构（如果表字段和原有一致，直接用data）
      setFavorites(data || []);
    } catch (err) {
      setError('加载收藏失败：' + err.message);
      console.error('Supabase加载失败：', err);
    } finally {
      setLoading(false);
    }
  };

  // 4. 初始化加载数据
  useEffect(() => {
    fetchFavorites();
  }, []);

  // 5. 新增收藏（对接Supabase）
  const handleSaveFavorite = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert('请输入收藏名称！');
      return;
    }

    try {
      // 向Supabase插入新收藏
      const { data, error } = await supabase
        .from('favorites')
        .insert([
          {
            title: newTitle,
            type: newType,
            // 可选：补充其他字段（如remark/cover_url等，根据你的表结构）
          }
        ])
        .select(); // 插入后返回新增的数据

      if (error) throw error;

      // 刷新列表 + 重置表单
      if (error) throw error;

await fetchFavorites(); // 重新拉取数据库
setNewTitle('');
setNewType('书籍');
      setNewTitle('');
      setNewType('书籍');
      alert('收藏添加成功！');
    } catch (err) {
      alert('添加收藏失败：' + err.message);
      console.error('Supabase插入失败：', err);
    }
  };
  <button
  onClick={handleSaveFavorite}
  disabled={loading}
  className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
>
  {loading ? "保存中..." : "保存收藏"}
</button>

  // 6. 可选：添加删除功能（保留原有UI简洁性，按需开启）
  const handleDeleteFavorite = async (id) => {
    if (!confirm('确定删除这个收藏吗？')) return;
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', id);

      if (error) throw error;
      // 刷新列表
      setFavorites(favorites.filter(item => item.id !== id));
    } catch (err) {
      alert('删除失败：' + err.message);
    }
  };

  return (
    <main className="flex flex-col items-center justify-center px-6 h-full pt-20 pb-16">
      <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-center mb-10">
        我的收藏
      </h1>

      {/* 错误提示 */}
      {error && (
        <div className="w-full max-w-2xl mb-6 p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">
          {error}
        </div>
      )}

      <div className="w-full max-w-2xl">
        {/* 收藏列表 */}
        <div className="space-y-4">
          {loading ? (
            // 加载中占位（适配原有样式）
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800 animate-pulse">
              <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded-full mb-2"></div>
              <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            </div>
          ) : favorites.length === 0 ? (
            // 空数据提示
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800 text-center">
              <p className="text-gray-500 dark:text-gray-400">暂无收藏，点击下方「新增收藏」添加吧～</p>
            </div>
          ) : (
            // 收藏列表（保留原有样式）
            favorites.map((item) => (
              <div
                key={item.id}
                className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800 relative"
              >
                {/* 可选：删除按钮（放在卡片右上角） */}
                <button
                  onClick={() => handleDeleteFavorite(item.id)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                >
                  🗑️
                </button>
                
                <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full mb-2 inline-block">
                  {item.type}
                </span>
                <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mt-2">
                  {item.title}
                </h3>
              </div>
            ))
          )}
        </div>

        {/* 新增收藏表单（保留原有样式，对接Supabase） */}
        <div className="mt-10 bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
            新增收藏
          </h3>
          <input
            type="text"
            placeholder="输入收藏名称"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full p-2 mb-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="w-full p-2 mb-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
          >
            <option value="书籍">书籍</option>
            <option value="电影">电影</option>
            <option value="音乐">音乐</option>
            <option value="游戏">游戏</option>
            <option value="其他">其他</option>
          </select>
          <button
            onClick={handleSaveFavorite}
            className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            保存收藏
          </button>
        </div>
      </div>
    </main>
  );
}