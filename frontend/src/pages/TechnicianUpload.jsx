import { useState } from 'react'
import api from '../api'

export default function TechnicianUpload() {
  const [form, setForm] = useState({
    patientName: '', patientId: '', scanType: 'RGB', region: 'Frontal'
  })
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState(null)

  const onChange = (e) => setForm(prev => ({...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setStatus(null)
    if (!file) return setStatus({ type:'error', msg:'Please select an image file' })
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => fd.append(k, v))
      fd.append('scanImage', file)
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type':'multipart/form-data' } })
      setStatus({ type:'ok', msg:`Uploaded at ${new Date(data.uploadDate).toLocaleString()}` })
      setForm({ patientName:'', patientId:'', scanType:'RGB', region:'Frontal' })
      setFile(null)
    } catch (e) {
      setStatus({ type:'error', msg: e?.response?.data?.message || 'Upload failed' })
    }
  }

  return (
    <div className="card">
      <h3>Technician – Upload Scan</h3>
      <form onSubmit={onSubmit}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <div>
            <label className="label">Patient Name</label>
            <input className="input" name="patientName" value={form.patientName} onChange={onChange} />
          </div>
          <div>
            <label className="label">Patient ID</label>
            <input className="input" name="patientId" value={form.patientId} onChange={onChange} />
          </div>
          <div>
            <label className="label">Scan Type</label>
            <select className="input" name="scanType" value={form.scanType} onChange={onChange}>
              <option value="RGB">RGB</option>
            </select>
          </div>
          <div>
            <label className="label">Region</label>
            <select className="input" name="region" value={form.region} onChange={onChange}>
              <option>Frontal</option>
              <option>Upper Arch</option>
              <option>Lower Arch</option>
            </select>
          </div>
        </div>
        <div style={{marginTop:12}}>
          <label className="label">Upload Scan Image (JPG/PNG)</label>
          <input className="file" type="file" accept="image/png,image/jpeg" onChange={e=>setFile(e.target.files?.[0])} />
        </div>
        <button className="btn" style={{marginTop:16}}>Submit</button>
      </form>
      {status && <div style={{marginTop:12, color: status.type==='ok' ? '#86efac' : '#fca5a5'}}>{status.msg}</div>}
    </div>
  )
}
