require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const protect = require('./middleware/auth');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/status', (req, res) => res.json({ status: 'ok', app: 'Dosey API' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/medicines', protect, require('./routes/medicines'));
app.use('/api/doses', protect, require('./routes/doses'));
app.use('/api/routines', protect, require('./routes/routines'));
app.use('/api/health', protect, require('./routes/health'));
app.use('/api/dashboard', protect, require('./routes/dashboard'));
app.use('/api/reports', protect, require('./routes/reports'));

// Serve the built React app in production
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use('/api', (req, res) => res.status(404).json({ message: `No route for ${req.method} ${req.originalUrl}` }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  res.status(err.status || 500).json({ message: err.message || 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Dosey API running on http://localhost:${PORT}`));
});
