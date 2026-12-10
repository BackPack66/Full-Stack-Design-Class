let mysql = require('mysql2');

let con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Jays24163",
    database: "customerdb"
});

con.connect(function(err) {
    if (err) throw err;
    let sql = "DELETE FROM customers WHERE email = ?";
    con.query(sql, ["contact@company.example"], function (err, result) {
        if (err) throw err;
        console.log("Number of records deleted: " + result.affectedRows);
        con.end();
    });
});