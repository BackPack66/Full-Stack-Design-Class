const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// Connect to MySQL
let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jays24163"
});

// Check that an ID is a valid positive number
function validID(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Send database errors without crashing the server
function sendError(res, err) {
    console.log(err);
    res.status(500).send("A database error occurred.");
}

// Open the frontend when the server is visited
app.get('/', function(req, res) {
    res.sendFile(path.join(__dirname, 'Project Front End.html'));
});

// Set up the database and tables
con.connect(function(err) {
    if (err) throw err;
    console.log("Connected to MySQL server!");

    con.query("CREATE DATABASE IF NOT EXISTS College_Registration", function(err) {
        if (err) throw err;

        con.query("USE College_Registration", function(err) {
            if (err) throw err;

            let studentTable = `
                CREATE TABLE IF NOT EXISTS Student (
                    StudID INT AUTO_INCREMENT PRIMARY KEY,
                    lastName VARCHAR(100) NOT NULL,
                    firstName VARCHAR(100) NOT NULL,
                    email VARCHAR(150) NULL
                )
            `;

            con.query(studentTable, function(err) {
                if (err) throw err;
                console.log("Table 'Student' ready.");

                let facultyTable = `
                    CREATE TABLE IF NOT EXISTS Faculty (
                        FacultyID INT AUTO_INCREMENT PRIMARY KEY,
                        lastName VARCHAR(100) NOT NULL,
                        firstName VARCHAR(100) NOT NULL,
                        email VARCHAR(150) NULL
                    )
                `;

                con.query(facultyTable, function(err) {
                    if (err) throw err;
                    console.log("Table 'Faculty' ready.");

                    let courseTable = `
                        CREATE TABLE IF NOT EXISTS Course (
                            CourseID INT AUTO_INCREMENT PRIMARY KEY,
                            courseNumber VARCHAR(20) NOT NULL,
                            courseName VARCHAR(150) NOT NULL,
                            FacultyID INT NOT NULL,
                            enrollmentLimit INT NOT NULL,
                            FOREIGN KEY (FacultyID) REFERENCES Faculty(FacultyID)
                        )
                    `;

                    con.query(courseTable, function(err) {
                        if (err) throw err;

                        // Add the two required columns if an older Course table already exists
                        con.query("SHOW COLUMNS FROM Course", function(err, columns) {
                            if (err) throw err;

                            let hasCourseNumber = columns.some(function(column) {
                                return column.Field === "courseNumber";
                            });

                            let hasEnrollmentLimit = columns.some(function(column) {
                                return column.Field === "enrollmentLimit";
                            });

                            function startServer() {
                                console.log("Table 'Course' ready.");
                                app.listen(3001, function() {
                                    console.log("Server running on port 3001");
                                });
                            }

                            function addEnrollmentLimit() {
                                if (hasEnrollmentLimit) {
                                    startServer();
                                } else {
                                    con.query(
                                        "ALTER TABLE Course ADD enrollmentLimit INT NOT NULL DEFAULT 30",
                                        function(err) {
                                            if (err) throw err;
                                            startServer();
                                        }
                                    );
                                }
                            }

                            if (hasCourseNumber) {
                                addEnrollmentLimit();
                            } else {
                                con.query(
                                    "ALTER TABLE Course ADD courseNumber VARCHAR(20) NOT NULL DEFAULT ''",
                                    function(err) {
                                        if (err) throw err;
                                        addEnrollmentLimit();
                                    }
                                );
                            }
                        });
                    });
                });
            });
        });
    });
});

// -------------------- STUDENT SERVICE --------------------

// READ: Get all students
app.get('/api/student', function(req, res) {
    con.query("SELECT * FROM Student", function(err, result) {
        if (err) return sendError(res, err);
        res.send(result);
    });
});

// READ: Get one student by ID
app.get('/api/student/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid student ID.");
    }

    con.query("SELECT * FROM Student WHERE StudID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Student not found.");
        res.send(result[0]);
    });
});

// CREATE: Add a student
app.post('/api/student', function(req, res) {
    if (!req.body.firstName || !req.body.lastName) {
        return res.status(400).send("First name and last name are required.");
    }

    let sql = "INSERT INTO Student (firstName, lastName, email) VALUES (?, ?, ?)";
    let values = [req.body.firstName, req.body.lastName, req.body.email || null];

    con.query(sql, values, function(err, result) {
        if (err) return sendError(res, err);
        res.status(201).send("Student added! ID: " + result.insertId);
    });
});

// UPDATE: Update a student
app.put('/api/student/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid student ID.");
    }

    if (!req.body.firstName || !req.body.lastName) {
        return res.status(400).send("First name and last name are required.");
    }

    con.query("SELECT * FROM Student WHERE StudID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Student not found.");

        let sql = "UPDATE Student SET firstName = ?, lastName = ?, email = ? WHERE StudID = ?";
        let values = [req.body.firstName, req.body.lastName, req.body.email || null, req.params.id];

        con.query(sql, values, function(err, result) {
            if (err) return sendError(res, err);
            res.send(result.affectedRows + " student(s) updated.");
        });
    });
});

// DELETE: Delete a student
app.delete('/api/student/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid student ID.");
    }

    con.query("SELECT * FROM Student WHERE StudID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Student not found.");

        con.query("DELETE FROM Student WHERE StudID = ?", [req.params.id], function(err, result) {
            if (err) return sendError(res, err);
            res.send(result.affectedRows + " student(s) deleted.");
        });
    });
});

// -------------------- FACULTY SERVICE --------------------

// READ: Get all faculty
app.get('/api/faculty', function(req, res) {
    con.query("SELECT * FROM Faculty", function(err, result) {
        if (err) return sendError(res, err);
        res.send(result);
    });
});

// READ: Get one faculty member by ID
app.get('/api/faculty/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid faculty ID.");
    }

    con.query("SELECT * FROM Faculty WHERE FacultyID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Faculty member not found.");
        res.send(result[0]);
    });
});

// CREATE: Add a faculty member
app.post('/api/faculty', function(req, res) {
    if (!req.body.firstName || !req.body.lastName) {
        return res.status(400).send("First name and last name are required.");
    }

    let sql = "INSERT INTO Faculty (firstName, lastName, email) VALUES (?, ?, ?)";
    let values = [req.body.firstName, req.body.lastName, req.body.email || null];

    con.query(sql, values, function(err, result) {
        if (err) return sendError(res, err);
        res.status(201).send("Faculty member added! ID: " + result.insertId);
    });
});

// UPDATE: Update a faculty member
app.put('/api/faculty/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid faculty ID.");
    }

    if (!req.body.firstName || !req.body.lastName) {
        return res.status(400).send("First name and last name are required.");
    }

    con.query("SELECT * FROM Faculty WHERE FacultyID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Faculty member not found.");

        let sql = "UPDATE Faculty SET firstName = ?, lastName = ?, email = ? WHERE FacultyID = ?";
        let values = [req.body.firstName, req.body.lastName, req.body.email || null, req.params.id];

        con.query(sql, values, function(err, result) {
            if (err) return sendError(res, err);
            res.send(result.affectedRows + " faculty member(s) updated.");
        });
    });
});

// DELETE: Delete a faculty member (blocked if assigned to a course)
app.delete('/api/faculty/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid faculty ID.");
    }

    con.query("SELECT * FROM Faculty WHERE FacultyID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Faculty member not found.");

        con.query("SELECT * FROM Course WHERE FacultyID = ?", [req.params.id], function(err, courses) {
            if (err) return sendError(res, err);

            if (courses.length > 0) {
                return res.status(409).send("Cannot delete this faculty member because they are assigned to a course.");
            }

            con.query("DELETE FROM Faculty WHERE FacultyID = ?", [req.params.id], function(err, result) {
                if (err) return sendError(res, err);
                res.send(result.affectedRows + " faculty member(s) deleted.");
            });
        });
    });
});

// -------------------- COURSE SERVICE --------------------

// READ: Get all courses and their faculty members
app.get('/api/course', function(req, res) {
    let sql = `
        SELECT Course.CourseID, Course.courseNumber, Course.courseName,
               Course.FacultyID, Course.enrollmentLimit,
               Faculty.firstName AS teacherFirstName,
               Faculty.lastName AS teacherLastName
        FROM Course
        INNER JOIN Faculty ON Course.FacultyID = Faculty.FacultyID
    `;

    con.query(sql, function(err, result) {
        if (err) return sendError(res, err);
        res.send(result);
    });
});

// READ: Get all courses assigned to one faculty member
app.get('/api/course/faculty/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid faculty ID.");
    }

    let sql = `
        SELECT Course.CourseID, Course.courseNumber, Course.courseName,
               Course.FacultyID, Course.enrollmentLimit,
               Faculty.firstName AS teacherFirstName,
               Faculty.lastName AS teacherLastName
        FROM Course
        INNER JOIN Faculty ON Course.FacultyID = Faculty.FacultyID
        WHERE Course.FacultyID = ?
    `;

    con.query(sql, [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        res.send(result);
    });
});

// READ: Get one course by ID
app.get('/api/course/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid course ID.");
    }

    con.query("SELECT * FROM Course WHERE CourseID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Course not found.");
        res.send(result[0]);
    });
});

// CREATE: Add a course
app.post('/api/course', function(req, res) {
    if (!req.body.courseNumber || !req.body.courseName ||
        !validID(req.body.facultyId) ||
        !Number.isInteger(Number(req.body.enrollmentLimit)) ||
        Number(req.body.enrollmentLimit) < 1) {
        return res.status(400).send("Course number, course name, a valid faculty ID, and an enrollment limit greater than zero are required.");
    }

    con.query("SELECT * FROM Faculty WHERE FacultyID = ?", [req.body.facultyId], function(err, faculty) {
        if (err) return sendError(res, err);
        if (faculty.length === 0) return res.status(400).send("The faculty ID does not exist.");

        let sql = "INSERT INTO Course (courseNumber, courseName, FacultyID, enrollmentLimit) VALUES (?, ?, ?, ?)";
        let values = [req.body.courseNumber, req.body.courseName, req.body.facultyId, req.body.enrollmentLimit];

        con.query(sql, values, function(err, result) {
            if (err) return sendError(res, err);
            res.status(201).send("Course added! ID: " + result.insertId);
        });
    });
});

// UPDATE: Update a course
app.put('/api/course/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid course ID.");
    }

    if (!req.body.courseNumber || !req.body.courseName ||
        !validID(req.body.facultyId) ||
        !Number.isInteger(Number(req.body.enrollmentLimit)) ||
        Number(req.body.enrollmentLimit) < 1) {
        return res.status(400).send("Course number, course name, a valid faculty ID, and an enrollment limit greater than zero are required.");
    }

    con.query("SELECT * FROM Course WHERE CourseID = ?", [req.params.id], function(err, course) {
        if (err) return sendError(res, err);
        if (course.length === 0) return res.status(404).send("Course not found.");

        con.query("SELECT * FROM Faculty WHERE FacultyID = ?", [req.body.facultyId], function(err, faculty) {
            if (err) return sendError(res, err);
            if (faculty.length === 0) return res.status(400).send("The faculty ID does not exist.");

            let sql = "UPDATE Course SET courseNumber = ?, courseName = ?, FacultyID = ?, enrollmentLimit = ? WHERE CourseID = ?";
            let values = [req.body.courseNumber, req.body.courseName, req.body.facultyId, req.body.enrollmentLimit, req.params.id];

            con.query(sql, values, function(err, result) {
                if (err) return sendError(res, err);
                res.send(result.affectedRows + " course(s) updated.");
            });
        });
    });
});

// DELETE: Delete a course
app.delete('/api/course/:id', function(req, res) {
    if (!validID(req.params.id)) {
        return res.status(400).send("Please enter a valid course ID.");
    }

    con.query("SELECT * FROM Course WHERE CourseID = ?", [req.params.id], function(err, result) {
        if (err) return sendError(res, err);
        if (result.length === 0) return res.status(404).send("Course not found.");

        con.query("DELETE FROM Course WHERE CourseID = ?", [req.params.id], function(err, result) {
            if (err) return sendError(res, err);
            res.send(result.affectedRows + " course(s) deleted.");
        });
    });
});
