import express from 'express';
import multer from 'multer';
import cloudinary from '../cloudinary.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';
import { openDb, run, all } from '../db.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

router.post('/upload', authenticate, authorizeRole('technician'), upload.single('scanImage'), async (req, res) => {
  try {
    const { patientName, patientId, scanType, region } = req.body;
    if (!patientName || !patientId || !scanType || !region) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (!req.file) return res.status(400).json({ message: 'scanImage file is required' });

    // Upload buffer to Cloudinary
    const cldRes = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'oralvis/scans',
          resource_type: 'image'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    const imageUrl = cldRes.secure_url;
    const uploadDate = new Date().toISOString();
    const db = openDb();
    await run(db, `INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadDate, uploadedBy)
      VALUES (?,?,?,?,?,?,?)`, [patientName, patientId, scanType, region, imageUrl, uploadDate, req.user.id]);
    db.close();
    res.json({ message: 'Uploaded', imageUrl, uploadDate });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Upload failed' });
  }
});

router.get('/scans', authenticate, authorizeRole('dentist'), async (req, res) => {
  try {
    const db = openDb();
    const rows = await all(db, `SELECT * FROM scans ORDER BY datetime(uploadDate) DESC`);
    db.close();
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to fetch scans' });
  }
});

export default router;
