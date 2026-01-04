import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabase'
import './App.css'

// Types
interface User {
  id: string
  email: string
  name: string
  avatar_id: number
  created_at: string
  email_verified: boolean
  is_admin: boolean
}

interface Post {
  id: string
  user_id: string
  content: string
  is_anonymous: boolean
  category: string | null
  likes_count: number
  created_at: string
  user_name?: string
  user_email?: string
}

interface Reward {
  id: string
  rank: number
  title: string
  description: string
}

// Login Component
const Login: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      
      if (error) throw error

      // Check if user is admin
      const { data: userData } = await supabase
        .from('users')
        .select('is_admin')
        .eq('id', data.user?.id)
        .single()

      if (!userData?.is_admin) {
        await supabase.auth.signOut()
        throw new Error('Access denied. Admin privileges required.')
      }

      onLogin()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <span className="login-logo">🎯</span>
          <h1>Arc Admin</h1>
          <p>Sign in to access the admin dashboard</p>
        </div>
        
        <form onSubmit={handleLogin}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@arc.app"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

// Sidebar Component
const Sidebar: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const location = useLocation()

  const navItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/users', icon: '👥', label: 'Users' },
    { path: '/posts', icon: '💬', label: 'Community Posts' },
    { path: '/rewards', icon: '🏆', label: 'Rewards' },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo">🎯</span>
        <h2>Arc Admin</h2>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      
      <button className="logout-button" onClick={onLogout}>
        🚪 Sign Out
      </button>
    </aside>
  )
}

// Dashboard Component
const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalPosts: 0,
    totalHabits: 0,
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const [users, posts, habits] = await Promise.all([
      supabase.from('users').select('id, email_verified', { count: 'exact' }),
      supabase.from('community_posts').select('id', { count: 'exact' }),
      supabase.from('habits').select('id', { count: 'exact' }),
    ])

    const verifiedUsers = users.data?.filter(u => u.email_verified).length || 0

    setStats({
      totalUsers: users.count || 0,
      activeUsers: verifiedUsers,
      totalPosts: posts.count || 0,
      totalHabits: habits.count || 0,
    })
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="subtitle">Overview of Arc statistics</p>
      
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">👥</span>
          <div className="stat-info">
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>
        
        <div className="stat-card">
          <span className="stat-icon">✅</span>
          <div className="stat-info">
            <h3>{stats.activeUsers}</h3>
            <p>Verified Users</p>
          </div>
        </div>
        
        <div className="stat-card">
          <span className="stat-icon">💬</span>
          <div className="stat-info">
            <h3>{stats.totalPosts}</h3>
            <p>Community Posts</p>
          </div>
        </div>
        
        <div className="stat-card">
          <span className="stat-icon">🎯</span>
          <div className="stat-info">
            <h3>{stats.totalHabits}</h3>
            <p>Total Habits</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Users Component
const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })

    setUsers(data || [])
    setLoading(false)
  }

  const toggleAdmin = async (userId: string, isAdmin: boolean) => {
    await supabase
      .from('users')
      .update({ is_admin: !isAdmin })
      .eq('id', userId)
    
    fetchUsers()
  }

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="users-page">
      <h1>Users</h1>
      <p className="subtitle">Manage user accounts</p>
      
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Verified</th>
              <th>Admin</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="loading">Loading...</td>
              </tr>
            ) : filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`badge ${user.email_verified ? 'success' : 'warning'}`}>
                    {user.email_verified ? 'Yes' : 'No'}
                  </span>
                </td>
                <td>
                  <span className={`badge ${user.is_admin ? 'primary' : 'secondary'}`}>
                    {user.is_admin ? 'Admin' : 'User'}
                  </span>
                </td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <button
                    className="action-button"
                    onClick={() => toggleAdmin(user.id, user.is_admin)}
                  >
                    {user.is_admin ? 'Remove Admin' : 'Make Admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Posts Component
const Posts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    const { data } = await supabase
      .from('community_posts')
      .select(`
        *,
        users (name, email)
      `)
      .order('created_at', { ascending: false })
      .limit(100)

    const postsWithUsers = (data || []).map(post => ({
      ...post,
      user_name: post.users?.name,
      user_email: post.users?.email,
    }))

    setPosts(postsWithUsers)
    setLoading(false)
  }

  const deletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return
    
    await supabase.from('community_posts').delete().eq('id', postId)
    fetchPosts()
  }

  return (
    <div className="posts-page">
      <h1>Community Posts</h1>
      <p className="subtitle">View and moderate community posts (admin can see real usernames)</p>
      
      <div className="posts-list">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : posts.map((post) => (
          <div key={post.id} className="post-card">
            <div className="post-header">
              <div className="post-author">
                <strong>{post.is_anonymous ? 'Anonymous' : post.user_name}</strong>
                <span className="post-email">({post.user_email})</span>
                {post.is_anonymous && <span className="badge warning">Anonymous</span>}
              </div>
              <div className="post-meta">
                <span>{new Date(post.created_at).toLocaleString()}</span>
                {post.category && <span className="badge secondary">{post.category}</span>}
              </div>
            </div>
            <p className="post-content">{post.content}</p>
            <div className="post-footer">
              <span>❤️ {post.likes_count} likes</span>
              <button className="delete-button" onClick={() => deletePost(post.id)}>
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Rewards Component
const Rewards: React.FC = () => {
  const [rewards, setRewards] = useState<Reward[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Reward | null>(null)

  useEffect(() => {
    fetchRewards()
  }, [])

  const fetchRewards = async () => {
    const { data } = await supabase
      .from('leaderboard_rewards')
      .select('*')
      .order('rank')

    setRewards(data || [])
    setLoading(false)
  }

  const updateReward = async (reward: Reward) => {
    await supabase
      .from('leaderboard_rewards')
      .update({ title: reward.title, description: reward.description })
      .eq('id', reward.id)
    
    setEditing(null)
    fetchRewards()
  }

  const getRankEmoji = (rank: number) => {
    switch (rank) {
      case 1: return '🥇'
      case 2: return '🥈'
      case 3: return '🥉'
      default: return '🏆'
    }
  }

  return (
    <div className="rewards-page">
      <h1>Leaderboard Rewards</h1>
      <p className="subtitle">Edit rewards for top performers</p>
      
      <div className="rewards-grid">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : rewards.map((reward) => (
          <div key={reward.id} className="reward-card">
            <div className="reward-rank">{getRankEmoji(reward.rank)}</div>
            {editing?.id === reward.id ? (
              <div className="reward-form">
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Title"
                />
                <textarea
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Description"
                />
                <div className="form-actions">
                  <button className="save-button" onClick={() => updateReward(editing)}>
                    Save
                  </button>
                  <button className="cancel-button" onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3>{reward.title}</h3>
                <p>{reward.description}</p>
                <button className="edit-button" onClick={() => setEditing(reward)}>
                  ✏️ Edit
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// Main App Component
const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (session) {
      const { data: userData } = await supabase
        .from('users')
        .select('is_admin')
        .eq('id', session.user.id)
        .single()
      
      setIsAuthenticated(userData?.is_admin || false)
    }
    
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setIsAuthenticated(false)
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-logo">🎯</span>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar onLogout={handleLogout} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/posts" element={<Posts />} />
            <Route path="/rewards" element={<Rewards />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App

