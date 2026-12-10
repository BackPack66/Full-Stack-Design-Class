let mysql = require('mysql2');

let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jays24163",
    database: "customerdb"
});

con.connect(function(err) {
    if (err) throw err;
    let sql = "UPDATE customers SET phone = ? WHERE email = ?";
    con.query(sql, ["555-0101", "contact@company.example"], function (err, result) {
        if (err) throw err;
        console.log(result.affectedRows + " record(s) updated");
        con.end();
    });
});