const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'micah',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});



pool.getConnection()
    .then(connection => {
        console.log('✅ Database connected successfully');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err.message);
    });

// Serve HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.post('/create/', async (req, res) => {
    const { lastname, address, phone } = req.body;

 try {
        const connection = await pool.getConnection();
        const query = 'INSERT INTO patient (LastName, Address, PhoneNumber) VALUES (?, ?, ?)';
        const [result] = await connection.execute(query, [lastname, address, phone]);
        connection.release();
        
        res.json({ success: true, message: 'User created successfully', id: result.insertId });
    } catch(error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);


});