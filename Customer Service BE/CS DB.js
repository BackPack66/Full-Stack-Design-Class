var mysql = require('mysql2');

var con = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Jays24163"
});

con.connect(function(err) {
  if (err) throw err;
  console.log("Connected!");
  con.query("CREATE DATABASE IF NOT EXISTS customerdb", function (err, result) {
    if (err) throw err;
    console.log("Database is ready");
    con.end();
  });
});