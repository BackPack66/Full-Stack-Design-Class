const express = require('express');
const mysql = require('mysql2');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// Connect to MySQL
let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jays24163",
    database: "college_registration"
});

// READ: Get all students
app.get('/api/student', function(req, res) {
    con.query("SELECT * FROM Student", function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// READ: Get one student
app.get('/api/student/:id', function(req, res) {
    con.query("SELECT * FROM Student WHERE StudID = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// CREATE: Add a student
app.post('/api/student', function(req, res) {
    let sql = "INSERT INTO Student (firstName, lastName, email) VALUES (?, ?, ?)";
    let values = [req.body.firstName, req.body.lastName, req.body.email];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send("Student added! ID: " + result.insertId);
    });
});

// UPDATE: Update a student
app.put('/api/student/:id', function(req, res) {
    let sql = "UPDATE Student SET firstName = ?, lastName = ?, email = ? WHERE StudID = ?";
    let values = [req.body.firstName, req.body.lastName, req.body.email, req.params.id];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " student(s) updated");
    });
});

// DELETE: Delete a student
app.delete('/api/student/:id', function(req, res) {
    con.query("DELETE FROM Student WHERE StudID = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " student(s) deleted");
    });
});

// READ: Get all faculty
app.get('/api/faculty', function(req, res) {
    con.query("SELECT * FROM Faculty", function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// READ: Get one faculty member
app.get('/api/faculty/:id', function(req, res) {
    con.query("SELECT * FROM Faculty WHERE FacultyID = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// CREATE: Add a faculty member
app.post('/api/faculty', function(req, res) {
    let sql = "INSERT INTO Faculty (firstName, lastName, email) VALUES (?, ?, ?)";
    let values = [req.body.firstName, req.body.lastName, req.body.email];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send("Faculty member added! ID: " + result.insertId);
    });
});

// UPDATE: Update a faculty member
app.put('/api/faculty/:id', function(req, res) {
    let sql = "UPDATE Faculty SET firstName = ?, lastName = ?, email = ? WHERE FacultyID = ?";
    let values = [req.body.firstName, req.body.lastName, req.body.email, req.params.id];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " faculty member(s) updated");
    });
});

// DELETE: Delete a faculty member
app.delete('/api/faculty/:id', function(req, res) {
    con.query("DELETE FROM Faculty WHERE FacultyID = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " faculty member(s) deleted");
    });
});

// READ: Get all courses and their faculty members
app.get('/api/course', function(req, res) {
    let sql = `
        SELECT Course.CourseID, Course.courseName, Course.FacultyID,
               Faculty.firstName AS teacherFirstName, Faculty.lastName AS teacherLastName
        FROM Course
        INNER JOIN Faculty ON Course.FacultyID = Faculty.FacultyID
    `;

    con.query(sql, function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// READ: Get one course and its faculty member
app.get('/api/course/:id', function(req, res) {
    let sql = `
        SELECT Course.CourseID, Course.courseName, Course.FacultyID,
               Faculty.firstName AS teacherFirstName, Faculty.lastName AS teacherLastName
        FROM Course
        INNER JOIN Faculty ON Course.FacultyID = Faculty.FacultyID
        WHERE Course.CourseID = ?
    `;

    con.query(sql, [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result);
    });
});

// CREATE: Add a course
app.post('/api/course', function(req, res) {
    let sql = "INSERT INTO Course (courseName, FacultyID) VALUES (?, ?)";
    let values = [req.body.courseName, req.body.facultyId];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send("Course added! ID: " + result.insertId);
    });
});

// UPDATE: Update a course
app.put('/api/course/:id', function(req, res) {
    let sql = "UPDATE Course SET courseName = ?, FacultyID = ? WHERE CourseID = ?";
    let values = [req.body.courseName, req.body.facultyId, req.params.id];

    con.query(sql, values, function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " course(s) updated");
    });
});

// DELETE: Delete a course
app.delete('/api/course/:id', function(req, res) {
    con.query("DELETE FROM Course WHERE CourseID = ?", [req.params.id], function(err, result) {
        if (err) throw err;
        res.send(result.affectedRows + " course(s) deleted");
    });
});

// Start the server
app.listen(3000, function() {
    console.log("Server running on port 3000");
});