
const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const totalStudents = document.getElementById("totalStudents");
const searchInput = document.getElementById("searchInput");
const studentId = document.getElementById("studentId");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

let students = [];

async function loadStudents() {
    try {
        const response = await fetch("/api/students");
        students = await response.json();
        displayStudents();
    } catch (error) {
        alert("Could not load student records.");
    }
}

function displayStudents() {
    const search = searchInput.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.roll_number.toLowerCase().includes(search)
    );

    totalStudents.textContent = students.length;
    studentList.innerHTML = "";

    if (filteredStudents.length === 0) {
        studentList.innerHTML =
            `<tr><td colspan="5" class="empty-message">
            No students found
            </td></tr>`;
        return;
    }

    filteredStudents.forEach(student => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        const rollCell = document.createElement("td");
        rollCell.textContent = student.roll_number;

        const courseCell = document.createElement("td");
        courseCell.textContent = student.course;

        const emailCell = document.createElement("td");
        emailCell.textContent = student.email || "-";

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editStudent(student.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteStudent(student.id));

        actionCell.append(editButton, deleteButton);
        row.append(nameCell, rollCell, courseCell, emailCell, actionCell);
        studentList.appendChild(row);
    });
}

studentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const data = {
        name: document.getElementById("name").value.trim(),
        roll_number: document.getElementById("roll_number").value.trim(),
        course: document.getElementById("course").value.trim(),
        email: document.getElementById("email").value.trim()
    };

    if (!data.name || !data.roll_number || !data.course) {
        alert("Please fill in all required fields.");
        return;
    }

    const id = studentId.value;
    const url = id ? `/api/students/${id}` : "/api/students";
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Something went wrong.");
            return;
        }

        alert(result.message);
        studentForm.reset();
        resetForm();
        loadStudents();

    } catch (error) {
        alert("Could not connect to the server.");
    }
});

function editStudent(id) {
    const student = students.find(item => item.id === id);

    if (!student) return;

    studentId.value = student.id;
    document.getElementById("name").value = student.name;
    document.getElementById("roll_number").value = student.roll_number;
    document.getElementById("course").value = student.course;
    document.getElementById("email").value = student.email;

    formTitle.textContent = "Edit Student";
    submitBtn.textContent = "Update Student";
    cancelBtn.hidden = false;

    studentForm.scrollIntoView({ behavior: "smooth" });
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`/api/students/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Could not delete student.");
            return;
        }

        alert(result.message);
        loadStudents();

    } catch (error) {
        alert("Could not connect to the server.");
    }
}

function resetForm() {
    studentId.value = "";
    formTitle.textContent = "Add New Student";
    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", function() {
    studentForm.reset();
    resetForm();
});

searchInput.addEventListener("input", displayStudents);

loadStudents();
