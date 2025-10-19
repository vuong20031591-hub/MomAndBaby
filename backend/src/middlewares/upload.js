/**
 * Upload Middleware
 * Handle file uploads with multer
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads/posts');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-random-originalname
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  },
});

// File filter - only allow images
const fileFilter = (req, file, cb) => {
  console.log('[Upload] Processing file:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    fieldname: file.fieldname
  });

  const allowedTypes = /jpeg|jpg|png|gif|webp|heic/;
  const allowedMimeTypes = /image\/(jpeg|jpg|png|gif|webp|heic)/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedMimeTypes.test(file.mimetype) || file.mimetype === 'image/heic';

  if (extname && mimetype) {
    console.log('[Upload] File accepted:', file.originalname);
    cb(null, true);
  } else {
    console.error('[Upload] File rejected:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      extname: path.extname(file.originalname).toLowerCase()
    });
    cb(new Error('Chỉ chấp nhận file ảnh (JPEG, JPG, PNG, GIF, WebP, HEIC)'));
  }
};

// Multer upload instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
    files: 10, // Max 10 files
  },
  onError: (err, next) => {
    console.error('[Upload] Multer error:', err);
    next(err);
  }
});

// Custom middleware wrapper for better error handling
const uploadPostImages = (req, res, next) => {
  console.log('[Upload] Starting file upload process');
  console.log('[Upload] Request method:', req.method);
  console.log('[Upload] Request content-type:', req.get('content-type'));
  console.log('[Upload] Request content-length:', req.get('content-length'));
  console.log('[Upload] Request headers:', JSON.stringify(req.headers, null, 2));

  const uploadHandler = upload.array('images', 10);

  uploadHandler(req, res, (err) => {
    if (err) {
      console.error('[Upload] Upload error:', err);

      // Handle specific multer errors
      if (err instanceof multer.MulterError) {
        switch (err.code) {
          case 'LIMIT_FILE_SIZE':
            return res.status(400).json({
              success: false,
              message: 'File quá lớn. Kích thước tối đa là 5MB.',
              error: 'FILE_TOO_LARGE'
            });
          case 'LIMIT_FILE_COUNT':
            return res.status(400).json({
              success: false,
              message: 'Quá nhiều file. Tối đa 10 ảnh.',
              error: 'TOO_MANY_FILES'
            });
          case 'LIMIT_UNEXPECTED_FILE':
            return res.status(400).json({
              success: false,
              message: 'Field name không đúng. Sử dụng "images".',
              error: 'INVALID_FIELD_NAME'
            });
          default:
            return res.status(400).json({
              success: false,
              message: 'Lỗi upload file: ' + err.message,
              error: 'UPLOAD_ERROR'
            });
        }
      } else {
        // Handle custom file filter errors
        return res.status(400).json({
          success: false,
          message: err.message || 'Lỗi upload file',
          error: 'INVALID_FILE_TYPE'
        });
      }
    }

    console.log('[Upload] Upload successful, files count:', req.files ? req.files.length : 0);
    if (req.files && req.files.length > 0) {
      console.log('[Upload] Files received:', req.files.map(f => ({
        fieldname: f.fieldname,
        originalname: f.originalname,
        mimetype: f.mimetype,
        size: f.size
      })));
    } else {
      console.log('[Upload] No files received in req.files');
      console.log('[Upload] Request body keys:', Object.keys(req.body || {}));
    }
    next();
  });
};

module.exports = {
  uploadPostImages,
};
