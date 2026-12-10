const mysql = require('mysql2');

// Connect to MySQL server 
const con = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Jays24163" 
});

con.connect((err) => {
  if (err) throw err;
  console.log("Connected to MySQL server!");

  // 1. Create Database
  con.query("CREATE DATABASE IF NOT EXISTS college_registration", (err) => {
    if (err) throw err;
    console.log("Database 'college_registration' ready.");

    // 2. Create Student Table with Auto-Incrementing Primary Key
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS college_registration.Student (
        StudID INT AUTO_INCREMENT PRIMARY KEY,
        lastName VARCHAR(100) NOT NULL,
        firstName VARCHAR(100) NOT NULL,
        email VARCHAR(150) NULL
      )
    `;

    con.query(createTableQuery, (err) => {
      if (err) throw err;
      console.log("Table 'Student' ready.");

      const createFacultyTableQuery = `
        CREATE TABLE IF NOT EXISTS college_registration.Faculty (
          FacultyID INT AUTO_INCREMENT PRIMARY KEY,
          lastName VARCHAR(100) NOT NULL,
          firstName VARCHAR(100) NOT NULL,
          email VARCHAR(150) NULL
        )
      `;

      con.query(createFacultyTableQuery, (err) => {
        if (err) throw err;
        console.log("Table 'Faculty' ready.");

        const createCourseTableQuery = `
          CREATE TABLE IF NOT EXISTS college_registration.Course (
            CourseID INT AUTO_INCREMENT PRIMARY KEY,
            courseName VARCHAR(150) NOT NULL,
            FacultyID INT NOT NULL,
            FOREIGN KEY (FacultyID) REFERENCES college_registration.Faculty(FacultyID)
          )
        `;

        con.query(createCourseTableQuery, (err) => {
          if (err) throw err;
          console.log("Table 'Course' ready.");
          con.end(); // Close setup connection
        });
      });
    });
  });
});