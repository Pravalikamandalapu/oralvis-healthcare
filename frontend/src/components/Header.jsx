import { useNavigate } from 'react-router-dom'

export default function Header() {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const email = localStorage.getItem('email');
  const logout = () => { localStorage.clear(); navigate('/login'); }
  return (
    <div className="header">
      <h2>🦷 OralVis Healthcare</h2>
      <div>
        {role && <span className="tag" style={{marginRight:8}}>{role}</span>}
        {email && <span className="tag" style={{marginRight:8}}>{email}</span>}
        {role === 'technician' && <button className="btn secondary" onClick={()=>navigate('/upload')} style={{marginRight:8}}>Upload</button>}
        {role === 'dentist' && <button className="btn secondary" onClick={()=>navigate('/scans')} style={{marginRight:8}}>View Scans</button>}
        {role ? <button className="btn" onClick={logout}>Logout</button> : null}
      </div>
    </div>
  )
}
