
from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

# Database connection
def get_db_connection():
    conn = sqlite3.connect("students.db")
    conn.row_factory = sqlite3.Row
    return conn

# Create database table
def create_table():
    conn = get_db_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            roll_number TEXT NOT NULL UNIQUE,
            course TEXT NOT NULL,
            email TEXT
        )
    """)
    conn.commit()
    conn.close()

# Home page
@app.route("/")
def home():
    return render_template("index.html")

# Get all students
@app.route("/api/students", methods=["GET"])
def get_students():
    conn = get_db_connection()
    students = conn.execute(
        "SELECT * FROM students ORDER BY id DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(student) for student in students])

# Add student
@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.get_json()

    try:
        conn = get_db_connection()
        conn.execute(
            """INSERT INTO students
            (name, roll_number, course, email)
            VALUES (?, ?, ?, ?)""",
            (
                data["name"],
                data["roll_number"],
                data["course"],
                data.get("email", "")
            )
        )
        conn.commit()
        conn.close()

        return jsonify({"message": "Student added successfully!"}), 201

    except sqlite3.IntegrityError:
        return jsonify({"error": "Roll number already exists!"}), 400

# Update student
@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    data = request.get_json()

    try:
        conn = get_db_connection()
        cursor = conn.execute(
            """UPDATE students
            SET name = ?, roll_number = ?, course = ?, email = ?
            WHERE id = ?""",
            (
                data["name"],
                data["roll_number"],
                data["course"],
                data.get("email", ""),
                student_id
            )
        )
        conn.commit()
        conn.close()

        if cursor.rowcount == 0:
            return jsonify({"error": "Student not found!"}), 404

        return jsonify({"message": "Student updated successfully!"})

    except sqlite3.IntegrityError:
        return jsonify({"error": "Roll number already exists!"}), 400

# Delete student
@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    conn = get_db_connection()
    cursor = conn.execute(
        "DELETE FROM students WHERE id = ?",
        (student_id,)
    )
    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"error": "Student not found!"}), 404

    return jsonify({"message": "Student deleted successfully!"})

if __name__ == "__main__":
    create_table()
    app.run(debug=True,port=5001)
