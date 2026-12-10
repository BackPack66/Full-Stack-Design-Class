let mysql = require('mysql2');

let con = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: "customerdb"
});

con.connect(function(err) {
  if (err) throw err;
  con.query("SELECT id, name, email, phone FROM customers", function (err, result) {
    if (err) throw err;
    console.log(result);
    con.end();
  });
});
