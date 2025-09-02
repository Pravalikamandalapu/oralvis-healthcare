import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import TechnicianUpload from './pages/TechnicianUpload'
import DentistViewer from './pages/DentistViewer'
import ProtectedRoute from './components/ProtectedRoute'
import Header from './components/Header'

export default function App() {
  return (
    <div className="container">
      <Header />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/upload" element={
          <ProtectedRoute allowedRole="technician">
            <TechnicianUpload />
          </ProtectedRoute>
        }/>
        <Route path="/scans" element={
          <ProtectedRoute allowedRole="dentist">
            <DentistViewer />
          </ProtectedRoute>
        }/>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  )
}
