const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const Person = require('./models/Person');

const app = express();
const PORT = 3000;

// MongoDB Connection String
// Replace with your MongoDB Atlas connection string or use local MongoDB
const MONGODB_URI = 'mongodb://localhost:27017/persondb';
// For MongoDB Atlas: 'mongodb+srv://username:password@cluster.mongodb.net/persondb'

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.set('view engine', 'ejs');
app.use(express.static('public'));

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes

// GET /person - Display list of all people
app.get('/person', async (req, res) => {
  try {
    const people = await Person.find();
    res.render('index', { people });
  } catch (error) {
    res.status(500).send('Error fetching people: ' + error.message);
  }
});

// GET /person/create - Display form to create a person
app.get('/person/create', (req, res) => {
  res.render('create');
});

// POST /person - Create a new person
app.post('/person', async (req, res) => {
  try {
    const { name, age, gender, mobileNumber } = req.body;
    const newPerson = new Person({
      name,
      age,
      gender,
      mobileNumber
    });
    await newPerson.save();
    res.redirect('/person');
  } catch (error) {
    res.status(400).send('Error creating person: ' + error.message);
  }
});

// GET /person/edit/:id - Display form to edit a person
app.get('/person/edit/:id', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).send('Person not found');
    }
    res.render('edit', { person });
  } catch (error) {
    res.status(500).send('Error fetching person: ' + error.message);
  }
});

// PUT /person/:id - Update a person
app.put('/person/:id', async (req, res) => {
  try {
    const { name, age, gender, mobileNumber } = req.body;
    await Person.findByIdAndUpdate(req.params.id, {
      name,
      age,
      gender,
      mobileNumber
    });
    res.redirect('/person');
  } catch (error) {
    res.status(400).send('Error updating person: ' + error.message);
  }
});

// POST /person/:id/update - Alternative update route (for form submission)
app.post('/person/:id/update', async (req, res) => {
  try {
    const { name, age, gender, mobileNumber } = req.body;
    await Person.findByIdAndUpdate(req.params.id, {
      name,
      age,
      gender,
      mobileNumber
    });
    res.redirect('/person');
  } catch (error) {
    res.status(400).send('Error updating person: ' + error.message);
  }
});

// GET /person/delete/:id - Display confirmation page to delete a person
app.get('/person/delete/:id', async (req, res) => {
  try {
    const person = await Person.findById(req.params.id);
    if (!person) {
      return res.status(404).send('Person not found');
    }
    res.render('delete', { person });
  } catch (error) {
    res.status(500).send('Error fetching person: ' + error.message);
  }
});

// DELETE /person/:id - Delete a person
app.delete('/person/:id', async (req, res) => {
  try {
    await Person.findByIdAndDelete(req.params.id);
    res.redirect('/person');
  } catch (error) {
    res.status(400).send('Error deleting person: ' + error.message);
  }
});

// POST /person/:id/delete - Alternative delete route (for form submission)
app.post('/person/:id/delete', async (req, res) => {
  try {
    await Person.findByIdAndDelete(req.params.id);
    res.redirect('/person');
  } catch (error) {
    res.status(400).send('Error deleting person: ' + error.message);
  }
});

// Home route
app.get('/', (req, res) => {
  res.redirect('/person');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`View all people at http://localhost:${PORT}/person`);
});