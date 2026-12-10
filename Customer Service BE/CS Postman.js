const express = require('express');
const mysql = require('mysql2');

const app = express();
app.use(express.json());

// Connect to MySQL
let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jays24163",
    database: "catdb"
});

// READ: Get all cats
app.get('/api/cats', function(req, res) {
    con.query("SELECT * FROM cats", function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// READ: Get one cat
app.get('/api/cats/:id', function(req, res) {
    con.query("SELECT * FROM cats WHERE id = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// CREATE: Add a cat
app.post('/api/cats', function(req, res) {
    let sql = "INSERT INTO cats (name, breed, color) VALUES (?, ?, ?)";
    let values = [req.body.name, req.body.breed, req.body.color];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send("Cat added! ID: " + result.insertId);
    });
});

// UPDATE: Update a cat
app.put('/api/cats/:id', function(req, res) {
    let sql = "UPDATE cats SET name = ?, breed = ?, color = ? WHERE id = ?";
    let values = [req.body.name, req.body.breed, req.body.color, req.params.id];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " cat(s) updated");
    });
});

// DELETE: Delete a cat
app.delete('/api/cats/:id', function(req, res) {
    con.query("DELETE FROM cats WHERE id = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " cat(s) deleted");
    });
});

// Start the server
app.listen(3000, function() {
    console.log("Server running on port 3000");
});
