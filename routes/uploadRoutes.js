const express = require('express');
const multer = require('multer');
const { protect, admin } = require('../middleware/authMiddleware');
const { uploadImage } = require('../controllers/uploadController');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

router.post('/', protect, admin, upload.single('image'), uploadImage);

module.exports = router;
