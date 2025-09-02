import { useEffect, useState } from 'react'
import api from '../api'
import { jsPDF } from 'jspdf'

async function imgUrlToDataUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      resolve(canvas.toDataURL('image/jpeg'))
    }
    img.onerror = reject
    img.src = url + (url.includes('?') ? '&' : '?') + 'cachebust=' + Date.now()
  })
}

function downloadPdf(scan) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 40
  const line = (y) => doc.line(margin, y, 595 - margin, y)

  doc.setFontSize(18)
  doc.text('OralVis Healthcare - Scan Report', margin, 60)
  line(70)

  doc.setFontSize(12)
  const yStart = 100
  doc.text(`Patient Name: ${scan.patientName}`, margin, yStart)
  doc.text(`Patient ID: ${scan.patientId}`, margin, yStart + 20)
  doc.text(`Scan Type: ${scan.scanType}`, margin, yStart + 40)
  doc.text(`Region: ${scan.region}`, margin, yStart + 60)
  doc.text(`Upload Date: ${new Date(scan.uploadDate).toLocaleString()}`, margin, yStart + 80)

  const addImage = async () => {
    try {
      const dataUrl = await imgUrlToDataUrl(scan.imageUrl)
      const maxWidth = 595 - margin*2
      const maxHeight = 400
      // Create temp image to compute aspect ratio
      const temp = new Image()
      temp.src = dataUrl
      await new Promise(r => temp.onload = r)
      let w = temp.width, h = temp.height
      const scale = Math.min(maxWidth / w, maxHeight / h)
      w *= scale; h *= scale
      doc.addImage(dataUrl, 'JPEG', margin, yStart + 110, w, h)
      doc.save(`Scan_${scan.patientId}_${scan.id}.pdf`)
    } catch (e) {
      alert('Failed to embed image into PDF. Try opening the image and saving manually.')
    }
  }
  addImage()
}

export default function DentistViewer() {
  const [scans, setScans] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/scans')
        setScans(data)
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to fetch scans')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading) return <div className="card">Loading scans…</div>
  if (error) return <div className="card" style={{color:'#fca5a5'}}>{error}</div>

  return (
    <div className="card">
      <h3>Dentist – Scan Viewer</h3>
      <div className="grid" style={{marginTop:12}}>
        {scans.map(scan => (
          <div key={scan.id} className="card" style={{padding:12}}>
            <img src={scan.imageUrl} alt="scan" style={{width:'100%', height:160, objectFit:'cover', borderRadius:12, border:'1px solid #23324b'}} />
            <div style={{marginTop:10}}>
              <div><strong>{scan.patientName}</strong> • {scan.patientId}</div>
              <div className="tag" style={{marginTop:6}}>{scan.scanType} • {scan.region}</div>
              <div style={{fontSize:12, color:'#9fb2cd', marginTop:6}}>Uploaded: {new Date(scan.uploadDate).toLocaleString()}</div>
            </div>
            <div style={{display:'flex', gap:8, marginTop:10}}>
              <a className="btn secondary" href={scan.imageUrl} target="_blank" rel="noreferrer">View Full Image</a>
              <button className="btn" onClick={()=>downloadPdf(scan)}>Download PDF</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
