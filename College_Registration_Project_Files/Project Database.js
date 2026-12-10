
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
  con.query("CREATE DATABASE IF NOT EXISTS College_Registration", (err) => {
    if (err) throw err;
    console.log("Database 'College_Registration' ready.");

    // 2. Create Student Table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS College_Registration.Student (
        StudID INT AUTO_INCREMENT PRIMARY KEY,
        lastName VARCHAR(100) NOT NULL,
        firstName VARCHAR(100) NOT NULL,
        email VARCHAR(150) NULL
      )
    `;

    con.query(createTableQuery, (err) => {
      if (err) throw err;
      console.log("Table 'Student' ready.");

      // 3. Create Faculty Table
      const createFacultyTableQuery = `
        CREATE TABLE IF NOT EXISTS College_Registration.Faculty (
          FacultyID INT AUTO_INCREMENT PRIMARY KEY,
          lastName VARCHAR(100) NOT NULL,
          firstName VARCHAR(100) NOT NULL,
          email VARCHAR(150) NULL
        )
      `;

      con.query(createFacultyTableQuery, (err) => {
        if (err) throw err;
        console.log("Table 'Faculty' ready.");

        // 4. Create Course Table
        const createCourseTableQuery = `
          CREATE TABLE IF NOT EXISTS College_Registration.Course (
            CourseID INT AUTO_INCREMENT PRIMARY KEY,
            courseNumber VARCHAR(20) NOT NULL,
            courseName VARCHAR(150) NOT NULL,
            FacultyID INT NOT NULL,
            enrollmentLimit INT NOT NULL,
            FOREIGN KEY (FacultyID) REFERENCES College_Registration.Faculty(FacultyID)
          )
        `;

        con.query(createCourseTableQuery, (err) => {
          if (err) throw err;
          console.log("Table 'Course' ready.");

          // 5. Check Existing Course Columns
          con.query("SHOW COLUMNS FROM College_Registration.Course", (err, result) => {
            if (err) throw err;

            let hasCourseNumber = result.some(column => column.Field === "courseNumber");
            let hasEnrollmentLimit = result.some(column => column.Field === "enrollmentLimit");

            // Add Course Number if Missing
            function addCourseNumber() {
              if (hasCourseNumber) {
                addEnrollmentLimit();
              } else {
                con.query(
                  "ALTER TABLE College_Registration.Course ADD courseNumber VARCHAR(20) NOT NULL DEFAULT 'TBD'",
                  (err) => {
                    if (err) throw err;
                    console.log("Added courseNumber column.");
                    addEnrollmentLimit();
                  }
                );
              }
            }

            // Add Enrollment Limit if Missing
            function addEnrollmentLimit() {
              if (hasEnrollmentLimit) {
                finishSetup();
              } else {
                con.query(
                  "ALTER TABLE College_Registration.Course ADD enrollmentLimit INT NOT NULL DEFAULT 30",
                  (err) => {
                    if (err) throw err;
                    console.log("Added enrollmentLimit column.");
                    finishSetup();
                  }
                );
              }
            }

            // Finish Database Setup
            function finishSetup() {
              console.log("Course table updated.");
              console.log("Database setup complete!");

              con.end();
            }

            addCourseNumber();
          });
        });
      });
    });
  });
});
