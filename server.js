require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Successfully connected to MongoDB'))
  .catch(err => console.error('❌ Database connection error:', err));

// Job Application Schema & Model
const applicationSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  jobTitle: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Applied', 'Interview', 'Offer', 'Rejected'], 
    default: 'Applied' 
  },
  notes: { type: String, default: '' },
  resumeUrl: { type: String, default: '' },
  dateApplied: { type: Date, default: Date.now }
});

const Application = mongoose.model('Application', applicationSchema);

// --- API ROUTES ---

// 1. GET: Fetch all applications
app.get('/api/applications', async (req, res) => {
  try {
    const apps = await Application.find().sort({ dateApplied: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching applications' });
  }
});

// 2. POST: Add a new application
app.post('/api/applications', async (req, res) => {
  try {
    const { companyName, jobTitle, status, notes, resumeUrl } = req.body;
    const newApp = new Application({ companyName, jobTitle, status, notes, resumeUrl });
    await newApp.save();
    res.status(201).json(newApp);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create application. Check required fields.' });
  }
});

// 3. PUT: Update an application (Status, Notes, etc.)
app.put('/api/applications/:id', async (req, res) => {
  try {
    const updatedApp = await Application.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!updatedApp) return res.status(404).json({ error: 'Application not found' });
    res.json(updatedApp);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update application' });
  }
});

// 4. DELETE: Remove an application
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const deletedApp = await Application.findByIdAndDelete(req.params.id);
    if (!deletedApp) return res.status(404).json({ error: 'Application not found' });
    res.json({ message: 'Application deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server running smoothly on port ${PORT}`));