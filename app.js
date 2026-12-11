
const express = require("express");
const mysql = require("mysql2");

const app = express();

app.use(express.json());

// Connect Frontend
app.use(express.static("public"));

// MySQL Connection
const con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root"
});

// Connect to MySQL
con.connect((err) => {
    if (err) {
        console.log(err);
        return;
    }

    console.log("MySQL Connected Successfully!");

    // Create Database
    con.query("CREATE DATABASE IF NOT EXISTS student_db", (err) => {
        if (err) {
            console.log(err);
            return;
        }

        console.log("Database Created Successfully!");

        // Select Database
        con.changeUser({ database: "student_db" }, (err) => {
            if (err) {
                console.log(err);
                return;
            }

            // Create Table
            con.query(
                `CREATE TABLE IF NOT EXISTS students (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(100),
                    age INT,
                    department VARCHAR(100)
                )`,
                (err) => {
                    if (err) {
                        console.log(err);
                        return;
                    }

                    console.log("Table Created Successfully!");

                    // Start Server
                    app.listen(3000, () => {
                        console.log("Server running on port 3000");
                    });
                }
            );
        });
    });
});

// CREATE - Insert Student Records
app.post("/insert", (req, res) => {

    const students = Array.isArray(req.body)
        ? req.body
        : [req.body];

    if (students.length === 0 ||
        students.some(student =>
            !student.name ||
            !student.age ||
            !student.department
        )) {
        return res.status(400).send("Please enter valid student details!");
    }

    const sql = "INSERT INTO students (name, age, department) VALUES ?";

    const values = students.map(student => [
        student.name,
        student.age,
        student.department
    ]);

    con.query(sql, [values], (err, result) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.send("Student Inserted Successfully!");
        }
    });
});

// READ - Display Records
app.get("/students", (req, res) => {

    con.query("SELECT * FROM students", (err, result) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.json(result);
        }
    });
});

// UPDATE - Update Record
app.put("/update/:id", (req, res) => {

    const { name, age, department } = req.body;
    const id = req.params.id;

    const sql = "UPDATE students SET name=?, age=?, department=? WHERE id=?";

    con.query(sql, [name, age, department, id], (err, result) => {
        if (err) {
            res.status(500).send(err);
        } else if (result.affectedRows === 0) {
            res.status(404).send("Student Not Found!");
        } else {
            res.send("Student Updated Successfully!");
        }
    });
});

// DELETE - Delete Record
app.delete("/delete/:id", (req, res) => {

    const id = req.params.id;

    con.query("DELETE FROM students WHERE id=?", [id], (err, result) => {
        if (err) {
            res.status(500).send(err);
        } else if (result.affectedRows === 0) {
            res.status(404).send("Student Not Found!");
        } else {
            res.send("Student Deleted Successfully!");
        }
    });
});
