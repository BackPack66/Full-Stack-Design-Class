// Show the selected section
function showSection(sectionName, selectedButton) {
    document.querySelectorAll('.content-section').forEach(function(section) {
        section.classList.remove('active');
    });

    document.querySelectorAll('.tab-button').forEach(function(button) {
        button.classList.remove('active');
    });

    document.getElementById(sectionName).classList.add('active');
    selectedButton.classList.add('active');

    clearMessage();

    if (sectionName === 'students') loadStudents();
    if (sectionName === 'faculty') loadFaculty();
    if (sectionName === 'courses') loadCourses();
}

// Display a message to the user
function showMessage(message) {
    let messageBox = document.getElementById('message');
    messageBox.textContent = message;
    messageBox.classList.add('show');
}

function clearMessage() {
    let messageBox = document.getElementById('message');
    messageBox.textContent = '';
    messageBox.classList.remove('show');
}

// Make API requests and handle errors
async function apiRequest(url, method = 'GET', data = null) {
    let options = { method: method };

    if (data !== null) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(data);
    }

    let response = await fetch(url, options);
    let result = await response.text();

    if (!response.ok) {
        throw new Error(result || "The request could not be completed.");
    }

    try {
        return JSON.parse(result);
    } catch (err) {
        return result;
    }
}

// -------------------- STUDENTS --------------------

// READ: Get all students
async function loadStudents() {
    try {
        let students = await apiRequest('/api/student');
        let table = document.getElementById('studentTable');
        table.innerHTML = '';

        students.forEach(function(student) {
            table.innerHTML += `
                <tr>
                    <td>${student.StudID}</td>
                    <td>${student.firstName}</td>
                    <td>${student.lastName}</td>
                    <td>${student.email || ''}</td>
                    <td>
                        <button onclick="editStudent(${student.StudID})">Edit</button>
                        <button class="delete-button" onclick="deleteStudent(${student.StudID})">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        showMessage(err.message);
    }
}

// READ: Find one student
async function findStudent() {
    let id = document.getElementById('searchStudentID').value;

    if (!id) return showMessage("Enter a student ID.");

    try {
        let student = await apiRequest('/api/student/' + id);
        displayOneStudent(student);
    } catch (err) {
        showMessage(err.message);
    }
}

function displayOneStudent(student) {
    document.getElementById('studentTable').innerHTML = `
        <tr>
            <td>${student.StudID}</td>
            <td>${student.firstName}</td>
            <td>${student.lastName}</td>
            <td>${student.email || ''}</td>
            <td>
                <button onclick="editStudent(${student.StudID})">Edit</button>
                <button class="delete-button" onclick="deleteStudent(${student.StudID})">Delete</button>
            </td>
        </tr>
    `;
}

// Put a student's information into the form
async function editStudent(id) {
    try {
        let student = await apiRequest('/api/student/' + id);
        document.getElementById('studentID').value = student.StudID;
        document.getElementById('studentFirstName').value = student.firstName;
        document.getElementById('studentLastName').value = student.lastName;
        document.getElementById('studentEmail').value = student.email || '';
        window.scrollTo(0, 0);
    } catch (err) {
        showMessage(err.message);
    }
}

// CREATE or UPDATE a student
document.getElementById('studentForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    let id = document.getElementById('studentID').value;
    let student = {
        firstName: document.getElementById('studentFirstName').value.trim(),
        lastName: document.getElementById('studentLastName').value.trim(),
        email: document.getElementById('studentEmail').value.trim() || null
    };

    try {
        let result;

        if (id) {
            result = await apiRequest('/api/student/' + id, 'PUT', student);
        } else {
            result = await apiRequest('/api/student', 'POST', student);
        }

        showMessage(result);
        clearStudentForm();
        loadStudents();
    } catch (err) {
        showMessage(err.message);
    }
});

// DELETE: Delete a student
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
        let result = await apiRequest('/api/student/' + id, 'DELETE');
        showMessage(result);
        loadStudents();
    } catch (err) {
        showMessage(err.message);
    }
}

function clearStudentForm() {
    document.getElementById('studentForm').reset();
    document.getElementById('studentID').value = '';
}

// -------------------- FACULTY --------------------

// READ: Get all faculty
async function loadFaculty() {
    try {
        let faculty = await apiRequest('/api/faculty');
        let table = document.getElementById('facultyTable');
        table.innerHTML = '';

        faculty.forEach(function(person) {
            table.innerHTML += `
                <tr>
                    <td>${person.FacultyID}</td>
                    <td>${person.firstName}</td>
                    <td>${person.lastName}</td>
                    <td>${person.email || ''}</td>
                    <td>
                        <button onclick="editFaculty(${person.FacultyID})">Edit</button>
                        <button class="delete-button" onclick="deleteFaculty(${person.FacultyID})">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        showMessage(err.message);
    }
}

// READ: Find one faculty member
async function findFaculty() {
    let id = document.getElementById('searchFacultyID').value;

    if (!id) return showMessage("Enter a faculty ID.");

    try {
        let person = await apiRequest('/api/faculty/' + id);
        displayOneFaculty(person);
    } catch (err) {
        showMessage(err.message);
    }
}

function displayOneFaculty(person) {
    document.getElementById('facultyTable').innerHTML = `
        <tr>
            <td>${person.FacultyID}</td>
            <td>${person.firstName}</td>
            <td>${person.lastName}</td>
            <td>${person.email || ''}</td>
            <td>
                <button onclick="editFaculty(${person.FacultyID})">Edit</button>
                <button class="delete-button" onclick="deleteFaculty(${person.FacultyID})">Delete</button>
            </td>
        </tr>
    `;
}

// Put a faculty member's information into the form
async function editFaculty(id) {
    try {
        let person = await apiRequest('/api/faculty/' + id);
        document.getElementById('facultyID').value = person.FacultyID;
        document.getElementById('facultyFirstName').value = person.firstName;
        document.getElementById('facultyLastName').value = person.lastName;
        document.getElementById('facultyEmail').value = person.email || '';
        window.scrollTo(0, 0);
    } catch (err) {
        showMessage(err.message);
    }
}

// CREATE or UPDATE a faculty member
document.getElementById('facultyForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    let id = document.getElementById('facultyID').value;
    let person = {
        firstName: document.getElementById('facultyFirstName').value.trim(),
        lastName: document.getElementById('facultyLastName').value.trim(),
        email: document.getElementById('facultyEmail').value.trim() || null
    };

    try {
        let result;

        if (id) {
            result = await apiRequest('/api/faculty/' + id, 'PUT', person);
        } else {
            result = await apiRequest('/api/faculty', 'POST', person);
        }

        showMessage(result);
        clearFacultyForm();
        loadFaculty();
    } catch (err) {
        showMessage(err.message);
    }
});

// DELETE: Delete a faculty member
async function deleteFaculty(id) {
    if (!confirm("Are you sure you want to delete this faculty member?")) return;

    try {
        let result = await apiRequest('/api/faculty/' + id, 'DELETE');
        showMessage(result);
        loadFaculty();
    } catch (err) {
        showMessage(err.message);
    }
}

function clearFacultyForm() {
    document.getElementById('facultyForm').reset();
    document.getElementById('facultyID').value = '';
}

// -------------------- COURSES --------------------

// READ: Get all courses
async function loadCourses() {
    try {
        let courses = await apiRequest('/api/course');
        let table = document.getElementById('courseTable');
        table.innerHTML = '';

        courses.forEach(function(course) {
            table.innerHTML += `
                <tr>
                    <td>${course.CourseID}</td>
                    <td>${course.courseNumber}</td>
                    <td>${course.courseName}</td>
                    <td>${course.teacherFirstName} ${course.teacherLastName}</td>
                    <td>${course.enrollmentLimit}</td>
                    <td>
                        <button onclick="editCourse(${course.CourseID})">Edit</button>
                        <button class="delete-button" onclick="deleteCourse(${course.CourseID})">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        showMessage(err.message);
    }
}

// READ: Find one course
async function findCourse() {
    let id = document.getElementById('searchCourseID').value;

    if (!id) return showMessage("Enter a course ID.");

    try {
        let course = await apiRequest('/api/course/' + id);
        displayOneCourse(course);
    } catch (err) {
        showMessage(err.message);
    }
}

function displayOneCourse(course) {
    document.getElementById('courseTable').innerHTML = `
        <tr>
            <td>${course.CourseID}</td>
            <td>${course.courseNumber}</td>
            <td>${course.courseName}</td>
            <td>Faculty ID: ${course.FacultyID}</td>
            <td>${course.enrollmentLimit}</td>
            <td>
                <button onclick="editCourse(${course.CourseID})">Edit</button>
                <button class="delete-button" onclick="deleteCourse(${course.CourseID})">Delete</button>
            </td>
        </tr>
    `;
}

// READ: Find courses assigned to one faculty member
async function findCoursesByFaculty() {
    let id = document.getElementById('searchCourseFacultyID').value;

    if (!id) return showMessage("Enter a faculty ID.");

    try {
        let courses = await apiRequest('/api/course/faculty/' + id);
        let table = document.getElementById('courseTable');
        table.innerHTML = '';

        if (courses.length === 0) {
            showMessage("No courses found for this faculty member.");
            return;
        }

        courses.forEach(function(course) {
            table.innerHTML += `
                <tr>
                    <td>${course.CourseID}</td>
                    <td>${course.courseNumber}</td>
                    <td>${course.courseName}</td>
                    <td>${course.teacherFirstName} ${course.teacherLastName}</td>
                    <td>${course.enrollmentLimit}</td>
                    <td>
                        <button onclick="editCourse(${course.CourseID})">Edit</button>
                        <button class="delete-button" onclick="deleteCourse(${course.CourseID})">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        showMessage(err.message);
    }
}

// Put a course's information into the form
async function editCourse(id) {
    try {
        let course = await apiRequest('/api/course/' + id);
        document.getElementById('courseID').value = course.CourseID;
        document.getElementById('courseNumber').value = course.courseNumber;
        document.getElementById('courseName').value = course.courseName;
        document.getElementById('courseFacultyID').value = course.FacultyID;
        document.getElementById('enrollmentLimit').value = course.enrollmentLimit;
        window.scrollTo(0, 0);
    } catch (err) {
        showMessage(err.message);
    }
}

// CREATE or UPDATE a course
document.getElementById('courseForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    let id = document.getElementById('courseID').value;
    let course = {
        courseNumber: document.getElementById('courseNumber').value.trim(),
        courseName: document.getElementById('courseName').value.trim(),
        facultyId: document.getElementById('courseFacultyID').value,
        enrollmentLimit: document.getElementById('enrollmentLimit').value
    };

    try {
        let result;

        if (id) {
            result = await apiRequest('/api/course/' + id, 'PUT', course);
        } else {
            result = await apiRequest('/api/course', 'POST', course);
        }

        showMessage(result);
        clearCourseForm();
        loadCourses();
    } catch (err) {
        showMessage(err.message);
    }
});

// DELETE: Delete a course
async function deleteCourse(id) {
    if (!confirm("Are you sure you want to delete this course?")) return;

    try {
        let result = await apiRequest('/api/course/' + id, 'DELETE');
        showMessage(result);
        loadCourses();
    } catch (err) {
        showMessage(err.message);
    }
}

function clearCourseForm() {
    document.getElementById('courseForm').reset();
    document.getElementById('courseID').value = '';
}

// Load the student list when the page first opens
loadStudents();
