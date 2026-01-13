const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/businesses', require('./routes/businesses'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/images', require('./routes/images'));

const { initGridFS } = require('./utils/gridfs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowdsource';
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    initGridFS();
  })
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
