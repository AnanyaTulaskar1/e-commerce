const cloudinary = require('../config/cloudinaryConfig');
const fs = require('fs');

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image file required' });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'shopstream',
    });

    fs.unlinkSync(req.file.path);

    res.status(201).json({
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadImage };