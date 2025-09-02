import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Login() {
  const [email, setEmail] = useState('tech@oralvis.com')
  const [password, setPassword] = useState('Tech@123')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)
      localStorage.setItem('email', data.email)
      if (data.role === 'technician') navigate('/upload')
      else navigate('/scans')
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="card" style={{maxWidth:480, margin:'50px auto'}}>
      <h3>Login</h3>
      <p style={{color:'#9fb2cd'}}>Demo users are seeded for you.</p>
      <form onSubmit={onSubmit}>
        <label className="label">Email</label>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
        <label className="label" style={{marginTop:12}}>Password</label>
        <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/>
        {error && <div style={{color:'#fca5a5', marginTop:8}}>{error}</div>}
        <button className="btn" style={{marginTop:16, width:'100%'}}>Sign In</button>
      </form>

      <div style={{marginTop:16}}>
        <div className="tag" style={{display:'block', marginBottom:6}}>Technician: tech@oralvis.com / Tech@123</div>
        <div className="tag" style={{display:'block'}}>Dentist: dentist@oralvis.com / Dentist@123</div>
      </div>
    </div>
  )
}
