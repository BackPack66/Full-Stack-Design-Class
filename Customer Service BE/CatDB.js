var mysql = require('mysql2');

var con = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Jays24163"
});

con.connect(function(err) {
  if (err) throw err;
  console.log("Connected!");
  con.query("CREATE DATABASE IF NOT EXISTS catdb", function (err, result) {
    if (err) throw err;
    console.log("Database is ready");
    con.end();
  });
});

// Create the cats table
con.connect(function(err) {
    if (err) throw err;
    console.log("Connected to MySQL!");

    let sql = `CREATE TABLE IF NOT EXISTS cats`
        + `(id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,`
        + `name VARCHAR(255) NOT NULL,`
        + `breed VARCHAR(255),`
        + `color VARCHAR(100))`;

    con.query(sql, function(err) {
        if (err) throw err;
        console.log("Cats table is ready!");
    });
});