const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Legacy themed pages were merged into index.html as CSS themes
const legacyStyleRedirects = {
    '/semifun_index.html': '/?style=semifun',
    '/toofun_index.html': '/?style=toofun'
};

Object.entries(legacyStyleRedirects).forEach(([from, to]) => {
    app.get(from, (req, res) => res.redirect(301, to));
});

app.use(express.static('public'));

// Database setup
const dbPath = './props.db';
let db;

try {
    db = new sqlite3.Database(dbPath);
    
    // Create tables if they don't exist
    const createTableSQL = `
        CREATE TABLE IF NOT EXISTS props (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cat_number TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            type TEXT,
            acquisition_date DATE,
            method TEXT,
            value DECIMAL(10,2),
            location TEXT,
            description TEXT,
            condition TEXT,
            notes TEXT,
            photo_data BLOB,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;
    
    db.run(createTableSQL);

    const addMissingColumns = [
        'ALTER TABLE props ADD COLUMN booked_for TEXT',
        'ALTER TABLE props ADD COLUMN booked_by TEXT'
    ];

    addMissingColumns.forEach((sql) => {
        db.run(sql, (err) => {
            if (err && !String(err.message).toLowerCase().includes('duplicate column')) {
                console.error('Database migration error:', err.message);
            }
        });
    });
} catch (error) {
    console.error('Database initialization error:', error);
}

// API Routes

// Get all props
app.get('/api/props', (req, res) => {
    const query = 'SELECT * FROM props ORDER BY created_at DESC';
    
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Search props
app.get('/api/props/search', (req, res) => {
    const q = (req.query.q || '').trim();

    const query = `
        SELECT * FROM props
        WHERE cat_number LIKE ?
           OR title LIKE ?
           OR type LIKE ?
           OR location LIKE ?
           OR description LIKE ?
           OR notes LIKE ?
           OR condition LIKE ?
           OR method LIKE ?
           OR booked_for LIKE ?
           OR booked_by LIKE ?
        ORDER BY created_at DESC
    `;

    const likeValue = `%${q}%`;

    if (!q) {
        return db.all('SELECT * FROM props ORDER BY created_at DESC', [], (err, rows) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json(rows);
        });
    }

    db.all(query, [
        likeValue,
        likeValue,
        likeValue,
        likeValue,
        likeValue,
        likeValue,
        likeValue,
        likeValue,
        likeValue,
        likeValue
    ], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(rows);
    });
});

// Get single prop
app.get('/api/props/:id', (req, res) => {
    const query = 'SELECT * FROM props WHERE id = ?';
    
    db.get(query, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Prop not found' });
        }
        res.json(row);
    });
});

// Create new prop
app.post('/api/props', (req, res) => {
    const {
        cat_number,
        title,
        type,
        acquisition_date,
        method,
        value,
        location,
        description,
        condition,
        notes,
        photo_data,
        booked_for,
        booked_by
    } = req.body;
    
    // Insert into database
    const query = `
        INSERT INTO props (
            cat_number, title, type, acquisition_date, method,
            value, location, description, condition, notes, photo_data, booked_for, booked_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    db.run(query, [
        cat_number,
        title,
        type || null,
        acquisition_date,
        method || null,
        value || null,
        location || null,
        description || null,
        condition || null,
        notes || null,
        photo_data || null,
        booked_for || null,
        booked_by || null
    ], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ id: this.lastID, message: 'Prop created successfully' });
    });
});

// Update prop
app.put('/api/props/:id', (req, res) => {
    const { 
        cat_number,
        title,
        type,
        acquisition_date,
        method,
        value,
        location,
        description,
        condition,
        notes,
        booked_for,
        booked_by
    } = req.body;
    
    // Update query
    const query = `
        UPDATE props SET 
            cat_number = ?, 
            title = ?, 
            type = ?,
            acquisition_date = ?,
            method = ?,
            value = ?,
            location = ?,
            description = ?,
            condition = ?,
            notes = ?,
            booked_for = ?,
            booked_by = ?
        WHERE id = ?
    `;
    
    db.run(query, [
        cat_number,
        title,
        type || null,
        acquisition_date,
        method || null,
        value || null,
        location || null,
        description || null,
        condition || null,
        notes || null,
        booked_for || null,
        booked_by || null,
        req.params.id
    ], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Prop not found' });
        }
        res.json({ message: 'Prop updated successfully' });
    });
});

// Delete prop
app.delete('/api/props/:id', (req, res) => {
    const query = 'DELETE FROM props WHERE id = ?';
    
    db.run(query, [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Prop not found' });
        }
        res.json({ message: 'Prop deleted successfully' });
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
