const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bloodconnect'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
    
    // Create tables if they don't exist
    createTables();
});

// Create database tables
function createTables() {
    // Users table
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) NOT NULL UNIQUE,
            email VARCHAR(100) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    // Donors table
    const createDonorsTable = `
        CREATE TABLE IF NOT EXISTS donors (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            blood_group VARCHAR(5) NOT NULL,
            city VARCHAR(50) NOT NULL,
            state VARCHAR(50) NOT NULL,
            pincode VARCHAR(10) NOT NULL,
            phone_number VARCHAR(15) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    db.query(createUsersTable, (err) => {
        if (err) console.error('Error creating users table:', err);
        else console.log('Users table ready');
    });
    
    db.query(createDonorsTable, (err) => {
        if (err) console.error('Error creating donors table:', err);
        else console.log('Donors table ready');
    });
}

// Routes

// User signup
app.post('/api/signup', async (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    
    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert user
        const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
        db.query(query, [username, email, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Username or email already exists' });
                }
                return res.status(500).json({ message: 'Database error' });
            }
            
            res.status(201).json({ message: 'User created successfully' });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// User login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], async (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        const user = results[0];
        
        try {
            const isValidPassword = await bcrypt.compare(password, user.password);
            
            if (!isValidPassword) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            
            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;
            
            res.json({
                message: 'Login successful',
                user: userWithoutPassword
            });
        } catch (error) {
            res.status(500).json({ message: 'Server error' });
        }
    });
});

// Register donor
app.post('/api/register-donor', (req, res) => {
    const { name, blood_group, city, state, pincode, phone_number } = req.body;
    
    if (!name || !blood_group || !city || !state || !pincode || !phone_number) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    
    const query = 'INSERT INTO donors (name, blood_group, city, state, pincode, phone_number) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [name, blood_group, city, state, pincode, phone_number], (err, result) => {
        if (err) {
            console.error('Error registering donor:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        
        res.status(201).json({ message: 'Donor registered successfully' });
    });
});

// Search donors
app.get('/api/search-donors', (req, res) => {
    const { blood_group, city, state, pincode, phone_number } = req.query;
    
    let query = 'SELECT * FROM donors WHERE 1=1';
    const params = [];
    
    if (blood_group) {
        query += ' AND blood_group = ?';
        params.push(blood_group);
    }
    
    if (city) {
        query += ' AND city LIKE ?';
        params.push(`%${city}%`);
    }
    
    if (state) {
        query += ' AND state LIKE ?';
        params.push(`%${state}%`);
    }
    
    if (pincode) {
        query += ' AND pincode = ?';
        params.push(pincode);
    }
    
    if (phone_number) {
        query += ' AND phone_number = ?';
        params.push(phone_number);
    }
    
    query += ' ORDER BY created_at DESC';
    
    db.query(query, params, (err, results) => {
        if (err) {
            console.error('Error searching donors:', err);
            return res.status(500).json({ message: 'Database error' });
        }
        
        res.json({ donors: results });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});