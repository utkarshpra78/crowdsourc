const express = require('express');
const mongoose = require('mongoose');
const { getImageStream } = require('../utils/gridfs');

const router = express.Router();

router.get('/:id', async (req, res) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.id);
    const stream = getImageStream(fileId);
    
    stream.on('error', (error) => {
      if (error.code === 'ENOENT' || error.message.includes('FileNotFound')) {
        return res.status(404).json({ message: 'Image not found' });
      }
      res.status(500).json({ message: 'Error retrieving image' });
    });

    stream.on('data', (chunk) => {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'image/jpeg');
      }
      res.write(chunk);
    });

    stream.on('end', () => {
      res.end();
    });
  } catch (error) {
    res.status(400).json({ message: 'Invalid image ID' });
  }
});

module.exports = router;
