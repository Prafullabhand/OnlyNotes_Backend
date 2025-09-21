require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();

// ✅ CORS fix
const corsOptions = {
  origin: "http://localhost:3000", // frontend
  credentials: true,
};
app.use(cors(corsOptions));

app.use(bodyParser.json());

// static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// connect db
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('MONGO_URI not set — skipping mongoose connection (you can still run with local uploads)');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error', err);
  }
};
connectDB();

// routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/notes', require('./routes/notes'));

// simple root
app.get('/', (req, res) => res.send('OnlyNotes backend up'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
