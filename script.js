// Faculty Subject Management Dashboard
// Made by BCA Student
// Using LocalStorage to store data

// ---- GLOBAL DATA ----
// main students array - each student is an object
var students = [];

// assignments array
var assignments = [];

// totalClasses for attendance calculation
var totalClasses = 30;

// for modal - which student we are editing marks for
var currentMarkStudent = -1;

// sort direction flag
var sortAsc = false;

// ---- ON PAGE LOAD ----
window.onload = function() {
    // load data from localStorage
    loadData();

    // show today's date in header
    var d = new Date();
    var options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    document.getElementById('currentDate').innerText = d.toLocaleDateString('en-IN', options);

    // set today's date as default in date picker
    var today = d.toISOString().split('T')[0];
    document.getElementById('att-date').value = today;

    // load dark mode preference
    if (localStorage.getItem('darkmode') === 'true') {
        document.body.classList.add('dark-mode');
        document.getElementById('darkBtn').innerText = 'Light Mode';
    }

    // render all pages on load
    renderAttendance();
    renderAssignments();
    renderPerformance();
    updateDashboard();
    populateStudentSelect();
};

// ---- DARK MODE TOGGLE ----
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        document.getElementById('darkBtn').innerText = 'Light Mode';
        localStorage.setItem('darkmode', 'true');
    } else {
        document.getElementById('darkBtn').innerText = 'Dark Mode';
        localStorage.setItem('darkmode', 'false');
    }
}

// ---- PAGE NAVIGATION ----
function showPage(pageName) {
    // hide all pages first
    var pages = document.querySelectorAll('.page');
    pages.forEach(function(p) {
        p.classList.remove('active');
    });

    // remove active from all nav buttons
    var navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(function(btn) {
        btn.classList.remove('active');
    });

    // show selected page
    document.getElementById('page-' + pageName).classList.add('active');
    document.getElementById('nav-' + pageName).classList.add('active');

    // refresh data when switching pages
    if (pageName === 'dashboard') updateDashboard();
    if (pageName === 'performance') renderPerformance();
    if (pageName === 'studentview') populateStudentSelect();
}

// ---- LOCALSTORAGE FUNCTIONS ----
function saveData() {
    localStorage.setItem('students_data', JSON.stringify(students));
    localStorage.setItem('assignments_data', JSON.stringify(assignments));
    localStorage.setItem('total_classes', totalClasses);
}

function loadData() {
    // get students from storage
    var s = localStorage.getItem('students_data');
    if (s) {
        students = JSON.parse(s);
        // migration: if old student doesn't have attendanceLog, add it
        students.forEach(function(stu) {
            if (!stu.attendanceLog) {
                stu.attendanceLog = {};
            }
        });
    }

    // get assignments from storage
    var a = localStorage.getItem('assignments_data');
    if (a) {
        assignments = JSON.parse(a);
    }

    // get total classes
    var tc = localStorage.getItem('total_classes');
    if (tc) {
        totalClasses = parseInt(tc);
        document.getElementById('total-classes').value = totalClasses;
    }
}

// ---- HELPER: Count how many days student was present ----
function getAttended(stu) {
    if (!stu.attendanceLog) return 0;
    var count = 0;
    for (var date in stu.attendanceLog) {
        if (stu.attendanceLog[date] === 'present') {
            count++;
        }
    }
    return count;
}

// ---- HELPER: Calculate Grade ----
function getGrade(percentage) {
    if (percentage >= 75) return 'A';
    else if (percentage >= 60) return 'B';
    else if (percentage >= 45) return 'C';
    else return 'F';
}

// ---- HELPER: Color class for grade ----
function gradeClass(g) {
    if (g === 'A') return 'grade-A';
    if (g === 'B') return 'grade-B';
    if (g === 'C') return 'grade-C';
    return 'grade-F';
}

// ==================================
// ---- ATTENDANCE MANAGEMENT ----
// ==================================

// add new student
function addStudent() {
    var name = document.getElementById('att-name').value.trim();
    var errEl = document.getElementById('att-error');

    // basic validation
    if (name === '') {
        errEl.innerText = 'Please enter student name.';
        return;
    }

    // check duplicate name
    for (var i = 0; i < students.length; i++) {
        if (students[i].name.toLowerCase() === name.toLowerCase()) {
            errEl.innerText = 'Student already added!';
            return;
        }
    }

    errEl.innerText = '';

    // create student object - now uses attendanceLog for date-wise tracking
    var newStudent = {
        name: name,
        attendanceLog: {},    // { "2026-04-13": "present", "2026-04-12": "absent" }
        marks: 0,
        hasMarks: false
    };

    students.push(newStudent);
    saveData();

    // clear input
    document.getElementById('att-name').value = '';

    renderAttendance();
    updateDashboard();
    populateStudentSelect();
}

// update total classes held
function updateTotalClasses() {
    var val = parseInt(document.getElementById('total-classes').value);
    if (isNaN(val) || val < 1) {
        alert('Enter valid number of classes');
        return;
    }
    totalClasses = val;
    saveData();
    renderAttendance();
    updateDashboard();
}

// ---- DATE-WISE ATTENDANCE ----

// teacher clicks "Take Attendance for This Date"
function loadDateAttendance() {
    var dateVal = document.getElementById('att-date').value;

    if (!dateVal) {
        alert('Please select a date first!');
        return;
    }

    if (students.length === 0) {
        alert('No students added yet. Add students first.');
        return;
    }

    // show the date-wise marking area
    document.getElementById('date-att-area').style.display = 'block';

    // show formatted date in heading
    // manually format because toLocaleDateString options can vary
    var parts = dateVal.split('-');
    var yr = parts[0], mo = parts[1], dy = parts[2];
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var formatted = dy + ' ' + months[parseInt(mo) - 1] + ' ' + yr;
    document.getElementById('date-att-heading').innerText = 'Marking Attendance for: ' + formatted;

    // render the date-wise table
    renderDateAttendance(dateVal);
}

// render the per-date attendance marking table
function renderDateAttendance(dateVal) {
    var tbody = document.getElementById('date-att-tbody');
    var html = '';

    students.forEach(function(stu, i) {
        if (!stu.attendanceLog) stu.attendanceLog = {};

        var status = stu.attendanceLog[dateVal] || 'notmarked';

        // show current status text
        var statusHtml = '';
        var rowStyle = '';
        if (status === 'present') {
            statusHtml = '<span style="color:green; font-weight:bold;">&#10004; Present</span>';
            rowStyle = 'background:#eaffea;';
        } else if (status === 'absent') {
            statusHtml = '<span style="color:red; font-weight:bold;">&#10008; Absent</span>';
            rowStyle = 'background:#ffeaea;';
        } else {
            statusHtml = '<span style="color:#aaa;">Not Marked</span>';
        }

        html += '<tr style="' + rowStyle + '">';
        html += '<td>' + (i + 1) + '</td>';
        html += '<td>' + stu.name + '</td>';
        html += '<td>' + statusHtml + '</td>';
        html += '<td><button class="btn-present" onclick="markPresentDate(' + i + ')">&#10004; Present</button></td>';
        html += '<td><button class="btn-absent" onclick="markAbsentDate(' + i + ')">&#10008; Absent</button></td>';
        html += '</tr>';
    });

    tbody.innerHTML = html;
}

// mark a student present for the selected date
function markPresentDate(studentIndex) {
    var dateVal = document.getElementById('att-date').value;
    if (!students[studentIndex].attendanceLog) {
        students[studentIndex].attendanceLog = {};
    }
    students[studentIndex].attendanceLog[dateVal] = 'present';
    saveData();
    renderDateAttendance(dateVal);
    renderAttendance();
    updateDashboard();
}

// mark a student absent for the selected date
function markAbsentDate(studentIndex) {
    var dateVal = document.getElementById('att-date').value;
    if (!students[studentIndex].attendanceLog) {
        students[studentIndex].attendanceLog = {};
    }
    students[studentIndex].attendanceLog[dateVal] = 'absent';
    saveData();
    renderDateAttendance(dateVal);
    renderAttendance();
    updateDashboard();
}

// remove student from list
function removeStudent(index) {
    var confirm_del = confirm('Remove ' + students[index].name + ' from list?');
    if (confirm_del) {
        students.splice(index, 1);
        saveData();
        renderAttendance();
        renderPerformance();
        updateDashboard();
        populateStudentSelect();

        // hide date area if no students left
        if (students.length === 0) {
            document.getElementById('date-att-area').style.display = 'none';
        }
    }
}

// render overall attendance summary table (without P/A buttons - those are date-wise)
function renderAttendance() {
    var tbody = document.getElementById('att-tbody');

    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">No students added yet.</td></tr>';
        return;
    }

    var html = '';
    students.forEach(function(stu, i) {
        if (!stu.attendanceLog) stu.attendanceLog = {};

        var attended = getAttended(stu);
        var attPct = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;

        // highlight students below 75% in red
        var rowClass = attPct < 75 ? 'low-att' : '';

        html += '<tr class="' + rowClass + '">';
        html += '<td>' + (i + 1) + '</td>';
        html += '<td>' + stu.name + '</td>';
        html += '<td>' + attended + ' / ' + totalClasses + '</td>';
        html += '<td>' + attPct + '%</td>';
        html += '<td><button class="btn-remove" onclick="removeStudent(' + i + ')">Remove</button></td>';
        html += '</tr>';
    });

    tbody.innerHTML = html;
}

// ==================================
// ---- ASSIGNMENT MANAGEMENT ----
// ==================================

function addAssignment() {
    var title = document.getElementById('assign-title').value.trim();
    var due = document.getElementById('assign-due').value;
    var errEl = document.getElementById('assign-error');

    if (title === '') {
        errEl.innerText = 'Assignment title is required.';
        return;
    }

    errEl.innerText = '';

    // create assignment object
    var newAssign = {
        title: title,
        dueDate: due,
        submissions: {}  // key = student name, value = { submitted: bool, marks: 0 }
    };

    // initialize submissions for all current students
    students.forEach(function(stu) {
        newAssign.submissions[stu.name] = { submitted: false, marks: 0 };
    });

    assignments.push(newAssign);
    saveData();

    document.getElementById('assign-title').value = '';
    document.getElementById('assign-due').value = '';

    renderAssignments();
}

// mark submitted or undo submission - called from the button
function markSubmitted(assignIndex, studentName) {
    if (!assignments[assignIndex].submissions[studentName]) {
        assignments[assignIndex].submissions[studentName] = { submitted: false, marks: 0 };
    }
    // toggle submitted status
    assignments[assignIndex].submissions[studentName].submitted =
        !assignments[assignIndex].submissions[studentName].submitted;

    saveData();
    renderAssignments();
    updateDashboard();
}

// save marks for assignment submission
function saveAssignMarks(assignIndex, studentName) {
    var safeId = studentName.replace(/ /g, '_').replace(/'/g, '');
    var inputId = 'assign-marks-' + assignIndex + '-' + safeId;
    var val = parseInt(document.getElementById(inputId).value);

    if (isNaN(val) || val < 0 || val > 10) {
        alert('Enter valid marks (0 to 10)');
        return;
    }

    if (!assignments[assignIndex].submissions[studentName]) {
        assignments[assignIndex].submissions[studentName] = { submitted: false, marks: 0 };
    }
    assignments[assignIndex].submissions[studentName].marks = val;
    saveData();
    alert('Marks saved!');
}

// delete assignment
function deleteAssignment(index) {
    if (confirm('Delete this assignment?')) {
        assignments.splice(index, 1);
        saveData();
        renderAssignments();
        updateDashboard();
    }
}

// render assignments section
function renderAssignments() {
    var listDiv = document.getElementById('assign-list');
    var subsDiv = document.getElementById('assign-submissions');

    if (assignments.length === 0) {
        listDiv.innerHTML = '<p style="color:#888; font-size:14px;">No assignments added yet.</p>';
        subsDiv.innerHTML = '';
        return;
    }

    var listHtml = '';
    var subsHtml = '';

    assignments.forEach(function(assign, ai) {
        // count how many students submitted
        var submittedCount = 0;
        students.forEach(function(stu) {
            if (assign.submissions[stu.name] && assign.submissions[stu.name].submitted) {
                submittedCount++;
            }
        });

        var completionPct = students.length > 0 ? Math.round((submittedCount / students.length) * 100) : 0;

        listHtml += '<div class="assign-card">';
        listHtml += '<h4>' + (ai + 1) + '. ' + assign.title + '</h4>';
        listHtml += '<p>Due: ' + (assign.dueDate || 'Not set') + '</p>';
        listHtml += '<p>Submitted: ' + submittedCount + ' / ' + students.length + ' (' + completionPct + '%)</p>';
        listHtml += '<button class="btn-remove" style="margin-top:6px;" onclick="deleteAssignment(' + ai + ')">Delete Assignment</button>';
        listHtml += '</div>';

        // submission table for this assignment
        if (students.length > 0) {
            subsHtml += '<h3>' + assign.title + ' - Student Submissions</h3>';
            subsHtml += '<table><thead>';
            subsHtml += '<tr><th>#</th><th>Student Name</th><th>Submission Status</th><th>Action Button</th><th>Marks (out of 10)</th><th>Save Marks</th></tr>';
            subsHtml += '</thead><tbody>';

            students.forEach(function(stu, si) {
                var sub = assign.submissions[stu.name] || { submitted: false, marks: 0 };

                // submitted badge
                var badge = sub.submitted
                    ? '<span class="badge-yes">&#10004; Submitted</span>'
                    : '<span class="badge-no">&#10008; Not Submitted</span>';

                // action button - green if not submitted, red to undo
                var btnText = sub.submitted ? '&#10008; Undo Submit' : '&#10004; Mark Submitted';
                var btnBg   = sub.submitted ? '#c0392b' : '#27ae60';
                var actionBtn = '<button onclick="markSubmitted(' + ai + ', \'' + stu.name + '\')" '
                    + 'style="background:' + btnBg + '; color:white; border:none; padding:5px 11px; '
                    + 'border-radius:3px; cursor:pointer; font-size:13px;">'
                    + btnText + '</button>';

                // marks input - escape name for id
                var safeId = stu.name.replace(/ /g, '_').replace(/'/g, '');
                var inputId = 'assign-marks-' + ai + '-' + safeId;

                subsHtml += '<tr>';
                subsHtml += '<td>' + (si + 1) + '</td>';
                subsHtml += '<td>' + stu.name + '</td>';
                subsHtml += '<td>' + badge + '</td>';
                subsHtml += '<td>' + actionBtn + '</td>';
                subsHtml += '<td><input type="number" id="' + inputId + '" value="' + sub.marks + '" '
                    + 'min="0" max="10" style="width:60px; padding:3px; border:1px solid #ccc; border-radius:3px;"></td>';
                subsHtml += '<td><button class="btn-marks" onclick="saveAssignMarks(' + ai + ', \'' + stu.name + '\')">Save</button></td>';
                subsHtml += '</tr>';
            });

            subsHtml += '</tbody></table><br>';
        }
    });

    listDiv.innerHTML = listHtml;
    subsDiv.innerHTML = subsHtml;
}

// ==================================
// ---- PERFORMANCE MANAGEMENT ----
// ==================================

// open marks modal for a student
function openMarksModal(index) {
    currentMarkStudent = index;
    document.getElementById('modal-student-name').innerText = students[index].name;
    document.getElementById('modal-marks').value = students[index].marks;
    document.getElementById('modal-error').innerText = '';
    document.getElementById('marks-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('marks-modal').style.display = 'none';
    currentMarkStudent = -1;
}

function saveMarks() {
    var val = parseInt(document.getElementById('modal-marks').value);
    var errEl = document.getElementById('modal-error');

    if (isNaN(val) || val < 0 || val > 100) {
        errEl.innerText = 'Please enter marks between 0 and 100.';
        return;
    }

    students[currentMarkStudent].marks = val;
    students[currentMarkStudent].hasMarks = true;
    saveData();
    closeModal();
    renderPerformance();
    updateDashboard();
}

// sort by marks - toggle ascending/descending
function sortByMarks() {
    sortAsc = !sortAsc;
    students.sort(function(a, b) {
        if (sortAsc) return a.marks - b.marks;
        else return b.marks - a.marks;
    });
    saveData();
    renderPerformance();
}

// render performance table
function renderPerformance() {
    var tbody = document.getElementById('perf-tbody');
    var searchVal = document.getElementById('search-name').value.toLowerCase();

    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No students found.</td></tr>';
        return;
    }

    var html = '';
    var count = 0;

    students.forEach(function(stu, i) {
        // filter by search
        if (searchVal !== '' && stu.name.toLowerCase().indexOf(searchVal) === -1) {
            return;
        }

        count++;
        var pct = stu.marks;
        var grade = getGrade(pct);
        var gc = gradeClass(grade);

        html += '<tr>';
        html += '<td>' + count + '</td>';
        html += '<td>' + stu.name + '</td>';
        html += '<td>' + (stu.hasMarks ? stu.marks + '/100' : 'Not set') + '</td>';
        html += '<td>' + (stu.hasMarks ? pct + '%' : '-') + '</td>';
        html += '<td><span class="' + gc + '">' + (stu.hasMarks ? grade : '-') + '</span></td>';
        html += '<td><button class="btn-marks" onclick="openMarksModal(' + i + ')">Add/Edit Marks</button></td>';
        html += '</tr>';
    });

    if (count === 0) {
        html = '<tr><td colspan="6">No matching students found.</td></tr>';
    }

    tbody.innerHTML = html;
}

// ==================================
// ---- STUDENT VIEW ----
// ==================================

function populateStudentSelect() {
    var sel = document.getElementById('sv-select');
    sel.innerHTML = '<option value="">-- Select --</option>';

    students.forEach(function(stu, i) {
        sel.innerHTML += '<option value="' + i + '">' + stu.name + '</option>';
    });

    // clear details
    document.getElementById('sv-details').innerHTML = '';
}

function showStudentDetails() {
    var sel = document.getElementById('sv-select');
    var idx = sel.value;

    if (idx === '') {
        document.getElementById('sv-details').innerHTML = '';
        return;
    }

    idx = parseInt(idx);
    var stu = students[idx];

    // attendance info - now uses attendanceLog
    if (!stu.attendanceLog) stu.attendanceLog = {};
    var attended = getAttended(stu);
    var attPct = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;
    var attStatus = attPct >= 75
        ? '<span style="color:green;">Good &#10004;</span>'
        : '<span style="color:red;">Low Attendance! &#9888;</span>';

    // marks info
    var grade = stu.hasMarks ? getGrade(stu.marks) : 'N/A';
    var gc = stu.hasMarks ? gradeClass(grade) : '';

    var html = '<div class="sv-block">';
    html += '<h4>Basic Info</h4>';
    html += '<p><b>Name:</b> ' + stu.name + '</p>';
    html += '<p><b>Attendance:</b> ' + attended + ' / ' + totalClasses + ' classes (' + attPct + '%) ' + attStatus + '</p>';
    html += '<p><b>Marks:</b> ' + (stu.hasMarks ? stu.marks + '/100 (' + stu.marks + '%)' : 'Not entered yet') + '</p>';
    html += '<p><b>Grade:</b> <span class="' + gc + '">' + grade + '</span></p>';
    html += '</div>';

    // show attendance log dates
    var logKeys = Object.keys(stu.attendanceLog);
    if (logKeys.length > 0) {
        html += '<div class="sv-block">';
        html += '<h4>Attendance Log (Date-wise)</h4>';
        html += '<table><thead><tr><th>Date</th><th>Status</th></tr></thead><tbody>';

        // sort dates (latest first)
        logKeys.sort().reverse().forEach(function(d) {
            var st = stu.attendanceLog[d];
            var stHtml = st === 'present'
                ? '<span style="color:green;">&#10004; Present</span>'
                : '<span style="color:red;">&#10008; Absent</span>';
            html += '<tr><td>' + d + '</td><td>' + stHtml + '</td></tr>';
        });

        html += '</tbody></table></div>';
    }

    // assignment details
    if (assignments.length > 0) {
        html += '<div class="sv-block">';
        html += '<h4>Assignment Status</h4>';
        html += '<table><thead><tr><th>Assignment</th><th>Due Date</th><th>Status</th><th>Marks (out of 10)</th></tr></thead><tbody>';

        var totalAssignMarks = 0;
        var submittedCount = 0;

        assignments.forEach(function(assign) {
            var sub = assign.submissions[stu.name] || { submitted: false, marks: 0 };
            var badge = sub.submitted
                ? '<span class="badge-yes">&#10004; Submitted</span>'
                : '<span class="badge-no">&#10008; Not Submitted</span>';
            if (sub.submitted) submittedCount++;
            totalAssignMarks += sub.marks;

            html += '<tr>';
            html += '<td>' + assign.title + '</td>';
            html += '<td>' + (assign.dueDate || 'N/A') + '</td>';
            html += '<td>' + badge + '</td>';
            html += '<td>' + sub.marks + '/10</td>';
            html += '</tr>';
        });

        html += '</tbody></table>';
        html += '<p style="margin-top:8px; font-size:14px;"><b>Total Assignment Marks: ' + totalAssignMarks + ' / ' + (assignments.length * 10) + '</b></p>';
        html += '<p style="font-size:14px;"><b>Assignments Submitted: ' + submittedCount + ' / ' + assignments.length + '</b></p>';
        html += '</div>';
    } else {
        html += '<div class="sv-block"><p>No assignments added yet.</p></div>';
    }

    document.getElementById('sv-details').innerHTML = html;
}

// ==================================
// ---- DASHBOARD UPDATE ----
// ==================================
function updateDashboard() {
    var total = students.length;
    document.getElementById('dash-total').innerText = total;

    if (total === 0) {
        document.getElementById('dash-attendance').innerText = '0%';
        document.getElementById('dash-assignment').innerText = '0%';
        document.getElementById('dash-marks').innerText = '0%';
        document.getElementById('dash-tbody').innerHTML = '<tr><td colspan="5">No students added yet.</td></tr>';
        return;
    }

    // calculate average attendance using attendanceLog
    var totalAttended = 0;
    students.forEach(function(stu) {
        totalAttended += getAttended(stu);
    });
    var avgAtt = totalClasses > 0 ? Math.round((totalAttended / (total * totalClasses)) * 100) : 0;
    document.getElementById('dash-attendance').innerText = avgAtt + '%';

    // calculate assignment completion percentage
    if (assignments.length > 0) {
        var totalPossible = assignments.length * total;
        var totalSubmitted = 0;
        assignments.forEach(function(assign) {
            students.forEach(function(stu) {
                if (assign.submissions[stu.name] && assign.submissions[stu.name].submitted) {
                    totalSubmitted++;
                }
            });
        });
        var assignPct = Math.round((totalSubmitted / totalPossible) * 100);
        document.getElementById('dash-assignment').innerText = assignPct + '%';
    } else {
        document.getElementById('dash-assignment').innerText = 'N/A';
    }

    // average marks
    var marksStudents = students.filter(function(s) { return s.hasMarks; });
    if (marksStudents.length > 0) {
        var totalMarks = 0;
        marksStudents.forEach(function(s) { totalMarks += s.marks; });
        var avgMarks = Math.round(totalMarks / marksStudents.length);
        document.getElementById('dash-marks').innerText = avgMarks + '%';
    } else {
        document.getElementById('dash-marks').innerText = 'N/A';
    }

    // fill dashboard summary table
    var html = '';
    students.forEach(function(stu) {
        if (!stu.attendanceLog) stu.attendanceLog = {};
        var attended = getAttended(stu);
        var attPct = totalClasses > 0 ? Math.round((attended / totalClasses) * 100) : 0;
        var grade = stu.hasMarks ? getGrade(stu.marks) : 'N/A';
        var gc = stu.hasMarks ? gradeClass(grade) : '';
        var status = attPct < 75
            ? '<span style="color:red;">Low Attendance</span>'
            : '<span style="color:green;">Good</span>';

        html += '<tr>';
        html += '<td>' + stu.name + '</td>';
        html += '<td>' + attPct + '%</td>';
        html += '<td>' + (stu.hasMarks ? stu.marks + '%' : 'Not set') + '</td>';
        html += '<td><span class="' + gc + '">' + grade + '</span></td>';
        html += '<td>' + status + '</td>';
        html += '</tr>';
    });

    document.getElementById('dash-tbody').innerHTML = html;
}
