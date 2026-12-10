
let section = "student";
let records = [];
let editId = null;

const config = {
    student: {
        title: "Students",
        url: "/api/student",
        id: "StudID",
        fields: [
            { name: "firstName", label: "First Name", required: true },
            { name: "lastName", label: "Last Name", required: true },
            { name: "email", label: "Email", type: "email" }
        ],
        columns: ["StudID", "firstName", "lastName", "email"]
    },

    faculty: {
        title: "Faculty",
        url: "/api/faculty",
        id: "FacultyID",
        fields: [
            { name: "firstName", label: "First Name", required: true },
            { name: "lastName", label: "Last Name", required: true },
            { name: "email", label: "Email", type: "email" }
        ],
        columns: ["FacultyID", "firstName", "lastName", "email"]
    },

    course: {
        title: "Courses",
        url: "/api/course",
        id: "CourseID",
        fields: [
            { name: "courseNumber", label: "Course Number", required: true },
            { name: "courseName", label: "Course Name", required: true },
            { name: "facultyId", label: "Faculty", type: "faculty", required: true },
            { name: "enrollmentLimit", label: "Enrollment Limit", type: "number", required: true }
        ],
        columns: [
            "CourseID",
            "courseNumber",
            "courseName",
            "teacherFirstName",
            "teacherLastName",
            "enrollmentLimit"
        ]
    }
};

// Get an error message from the backend
async function getErrorMessage(response) {
    try {
        const data = await response.json();
        return data.error || "Something went wrong.";
    } catch (error) {
        return "Something went wrong.";
    }
}

// Switch sections
function showSection(name) {
    section = name;

    document.getElementById("sectionTitle").textContent =
        config[name].title;

    loadRecords();
}

// Load records
async function loadRecords() {
    try {
        const response = await fetch(config[section].url);

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        records = await response.json();
        displayRecords();

    } catch (error) {
        alert(error.message || "Could not load records.");
    }
}

// Display records in table
function displayRecords() {
    const head = document.getElementById("tableHead");
    const body = document.getElementById("tableBody");

    head.innerHTML = "";
    body.innerHTML = "";

    let header = document.createElement("tr");

    config[section].columns.forEach(column => {
        let th = document.createElement("th");
        th.textContent = column;
        header.appendChild(th);
    });

    let actionHeader = document.createElement("th");
    actionHeader.textContent = "Actions";
    header.appendChild(actionHeader);

    head.appendChild(header);

    records.forEach(record => {
        let row = document.createElement("tr");

        config[section].columns.forEach(column => {
            let td = document.createElement("td");
            td.textContent = record[column] ?? "";
            row.appendChild(td);
        });

        let actionCell = document.createElement("td");

        let editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => openForm(record);

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteRecord(record);

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        body.appendChild(row);
    });
}

// Open form to add or edit
async function openForm(record = null) {
    editId = record ? record[config[section].id] : null;

    document.getElementById("formTitle").textContent =
        record ? "Edit Record" : "Add Record";

    const fields = document.getElementById("formFields");
    fields.innerHTML = "";

    try {
        for (let field of config[section].fields) {
            let label = document.createElement("label");
            label.textContent = field.label;

            let input;

            // Create faculty dropdown for courses
            if (field.type === "faculty") {
                input = document.createElement("select");
                input.name = field.name;
                input.required = field.required || false;

                let option = document.createElement("option");
                option.value = "";
                option.textContent = "Select Faculty";
                input.appendChild(option);

                const response = await fetch("/api/faculty");

                if (!response.ok) {
                    throw new Error(await getErrorMessage(response));
                }

                const faculty = await response.json();

                faculty.forEach(person => {
                    let option = document.createElement("option");
                    option.value = person.FacultyID;
                    option.textContent =
                        person.firstName + " " + person.lastName;

                    input.appendChild(option);
                });

                // Select existing faculty when editing a course
                if (record) {
                    input.value = record.FacultyID;
                }

            } else {
                input = document.createElement("input");
                input.type = field.type || "text";
                input.name = field.name;
                input.required = field.required || false;
                input.value = record ? record[field.name] ?? "" : "";

                if (field.type === "number") {
                    input.min = "1";
                    input.step = "1";
                }
            }

            fields.appendChild(label);
            fields.appendChild(input);
        }

        document.getElementById("modal").style.display = "flex";

    } catch (error) {
        alert(error.message || "Could not open form.");
    }
}

// Close form
function closeForm() {
    document.getElementById("modal").style.display = "none";
}

// Save record
document.getElementById("recordForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    let formData = new FormData(this);
    let data = Object.fromEntries(formData.entries());

    let url = config[section].url;
    let method = "POST";

    if (editId !== null) {
        url += "/" + editId;
        method = "PUT";
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        closeForm();
        this.reset();
        await loadRecords();

    } catch (error) {
        alert(error.message || "Could not save record.");
    }
});

// Delete record
async function deleteRecord(record) {
    let id = record[config[section].id];

    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    try {
        const response = await fetch(config[section].url + "/" + id, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        await loadRecords();

    } catch (error) {
        alert(error.message || "Could not delete record.");
    }
}

// Load students when page opens
showSection("student");
