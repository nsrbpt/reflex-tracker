const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'habits.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // We don't need a users table anymore since Clerk handles it
    
    // Create Habits table
    // user_id is now TEXT to hold Clerk's string IDs
    db.run(`CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      title TEXT,
      schedule_type TEXT,
      custom_days TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create Completions table
    db.run(`CREATE TABLE IF NOT EXISTS completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER,
      user_id TEXT,
      date TEXT,
      FOREIGN KEY(habit_id) REFERENCES habits(id),
      UNIQUE(habit_id, date)
    )`);
  }
});

module.exports = db;
