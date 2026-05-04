const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAuth } = require('@clerk/express');

// Require authentication for all habit routes
router.use(requireAuth());

// Get all habits for user
router.get('/', (req, res) => {
  // req.auth.userId is provided by Clerk
  db.all(`SELECT * FROM habits WHERE user_id = ?`, [req.auth.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Create a habit
router.post('/', (req, res) => {
  const { title, schedule_type, custom_days } = req.body;
  if (!title || !schedule_type) return res.status(400).json({ error: 'Missing fields' });

  db.run(
    `INSERT INTO habits (user_id, title, schedule_type, custom_days) VALUES (?, ?, ?, ?)`,
    [req.auth.userId, title, schedule_type, custom_days || ''],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, user_id: req.auth.userId, title, schedule_type, custom_days });
    }
  );
});

// Delete a habit
router.delete('/:id', (req, res) => {
  db.run(`DELETE FROM habits WHERE id = ? AND user_id = ?`, [req.params.id, req.auth.userId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    
    // Also delete completions for this habit
    db.run(`DELETE FROM completions WHERE habit_id = ? AND user_id = ?`, [req.params.id, req.auth.userId]);
    
    res.json({ message: 'Deleted successfully' });
  });
});

// Get all completions for user
router.get('/completions', (req, res) => {
  db.all(`SELECT * FROM completions WHERE user_id = ?`, [req.auth.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Format into map: { 'YYYY-MM-DD': { 'habitId': true } }
    const completionsMap = {};
    rows.forEach(row => {
      if (!completionsMap[row.date]) completionsMap[row.date] = {};
      completionsMap[row.date][row.habit_id] = true;
    });
    
    res.json(completionsMap);
  });
});

// Toggle completion
router.post('/completions/toggle', (req, res) => {
  const { habit_id, date, completed } = req.body;
  
  if (completed) {
    // Add completion
    db.run(
      `INSERT INTO completions (habit_id, user_id, date) VALUES (?, ?, ?)`,
      [habit_id, req.auth.userId, date],
      function(err) {
        if (err && !err.message.includes('UNIQUE')) return res.status(500).json({ error: err.message });
        res.json({ success: true });
      }
    );
  } else {
    // Remove completion
    db.run(
      `DELETE FROM completions WHERE habit_id = ? AND user_id = ? AND date = ?`,
      [habit_id, req.auth.userId, date],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
      }
    );
  }
});

module.exports = router;
