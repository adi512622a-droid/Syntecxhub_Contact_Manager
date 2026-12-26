const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// GET all contacts
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch contacts', error: err.message });
  }
});

// POST create a contact
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, notes } = req.body;
    const savedContact = await new Contact({ name, email, phone, notes }).save();
    res.status(201).json(savedContact);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Invalid contact data' });
  }
});

// PUT update a contact
router.put('/:id', async (req, res) => {
  try {
    const { name, email, phone, notes } = req.body;
    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, notes },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Contact not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update contact' });
  }
});

// DELETE a contact
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Contact not found' });
    res.json({ message: 'Contact deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete contact', error: err.message });
  }
});

module.exports = router;