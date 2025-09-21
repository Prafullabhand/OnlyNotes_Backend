const express = require('express');
const multer = require('multer');
const path = require('path');
const Note = require('../models/Note');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Multer storage (local uploads/)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads')); // ✅ correct folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

/**
 * ✅ GET all notes
 *    http://localhost:5000/api/notes
 */
// GET all notes
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json({ notes });   // ✅ wrap in object
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Upload note (admin only)
router.post(
  '/upload',
  authMiddleware,
  adminMiddleware,
  upload.single('file'),
  async (req, res) => {
    try {
      const { title } = req.body;
      if (!req.file) return res.status(400).json({ message: 'File missing' });

      const note = new Note({
        title: title || 'Untitled',
        file: req.file.filename,
      });

      await note.save();

      // ✅ Send in {note: ...} format so frontend works
      res.json({ note });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Serve files (download)
router.get('/file/:filename', (req, res) => {
  const filePath = path.join(__dirname, '..', 'uploads', req.params.filename);
  res.download(filePath, (err) => {
    if (err) {
      console.error(err);
      res.status(404).json({ message: 'File not found' });
    }
  });
});

module.exports = router;
