const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');

let bucket;

const initGridFS = () => {
  if (mongoose.connection.readyState === 1) {
    bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: 'photos'
    });
  }
};

mongoose.connection.once('open', () => {
  initGridFS();
});

const uploadImage = async (file) => {
  return new Promise((resolve, reject) => {
    if (!bucket) {
      initGridFS();
    }
    if (!bucket) {
      return reject(new Error('GridFS not initialized'));
    }

    const filename = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${file.originalname}`;
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: file.mimetype
    });

    uploadStream.on('error', (error) => {
      reject(error);
    });

    uploadStream.on('finish', () => {
      resolve(uploadStream.id.toString());
    });

    uploadStream.end(file.buffer);
  });
};

const getImageStream = (fileId) => {
  if (!bucket) {
    initGridFS();
  }
  if (!bucket) {
    throw new Error('GridFS not initialized');
  }
  const objectId = new mongoose.Types.ObjectId(fileId);
  return bucket.openDownloadStream(objectId);
};

const deleteImage = async (fileId) => {
  if (!bucket) {
    initGridFS();
  }
  if (!bucket) {
    throw new Error('GridFS not initialized');
  }
  const objectId = new mongoose.Types.ObjectId(fileId);
  await bucket.delete(objectId);
};

module.exports = { uploadImage, getImageStream, deleteImage, initGridFS };
