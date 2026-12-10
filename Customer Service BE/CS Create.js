let mysql = require('mysql2');

let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jays24163",
    database: "customerdb"
});

con.connect(function(err) {
    if (err) throw err;
    console.log("Connected!");
    let sql = "INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)";
    let values = ["Company Inc", "contact@company.example", "555-0100"];
    con.query(sql, values, function (err, result) {
        if (err) throw err;
        console.log("1 record inserted with ID " + result.insertId);
        con.end();
    });
});