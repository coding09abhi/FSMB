# 📚 Faculty Subject Management Dashboard

A simple and practical web-based dashboard built for college faculty to manage student attendance, assignments, and performance — all in one place.

---

## 🖥️ Project Overview

The **Faculty Subject Management Dashboard** is a front-end web project developed using **HTML**, **CSS**, and **JavaScript**, with a basic **PHP** file to demonstrate server-side concepts. It is designed for BCA/MCA academic purposes and simulates a real-world faculty management tool used in colleges.

All data is stored in the browser's **LocalStorage**, so it persists even after the page is refreshed — no database setup required to run the main dashboard.

---

## 📁 Project Structure

```
FSMD/
│
├── index.html       → Main dashboard page (all sections)
├── style.css        → Styling for the entire project
├── script.js        → All JavaScript logic and LocalStorage handling
├── backend.php      → Basic PHP demo (requires local PHP server)
└── README.md        → Project documentation (this file)
```

---

## ✨ Features

### 1. 📊 Dashboard
- Shows total number of students
- Displays average attendance percentage
- Shows assignment completion percentage
- Displays class average marks
- Performance summary table with grade and status

### 2. 📋 Attendance Management
- Add students by name
- Set total number of classes held
- **Pick any date** using a date picker and take attendance for that specific day
- Mark each student as **Present ✔** or **Absent ✘** per date
- Date-wise attendance table shows current status with color coding
  - 🟢 Green row = Present
  - 🔴 Red row = Absent
  - ⚪ Grey = Not yet marked
- Overall Attendance Summary table shows total present days and percentage
- Students below **75% attendance** are automatically highlighted in red

### 3. 📝 Assignment Management
- Add assignment title and due date
- View per-student submission status for each assignment
- Clear action buttons:
  - **✔ Mark Submitted** (green) — to record submission
  - **✘ Undo Submit** (red) — to revert if marked by mistake
- Add marks out of 10 for each submission
- Assignment card shows overall completion percentage

### 4. 📈 Student Performance
- Enter marks out of 100 per student (via popup modal)
- Auto-calculates percentage and assigns grade:

  | Marks (%) | Grade |
  |-----------|-------|
  | 75 – 100  |   A   |
  | 60 – 74   |   B   |
  | 45 – 59   |   C   |
  | 0  – 44   |   F   |

- Search student by name (live filter)
- Sort all students by marks (ascending / descending toggle)

### 5. 👤 Individual Student View
- Select any student from dropdown
- View:
  - Basic info (name, attendance %, marks, grade)
  - Date-wise attendance log (sorted latest first)
  - Per-assignment submission status and marks

### 6. 🌙 Dark Mode
- Toggle button in the header to switch between light and dark mode
- Preference is saved to LocalStorage (stays after refresh)

### 7. 💾 Data Persistence
- All student data, attendance logs, assignments, and marks are saved in **LocalStorage**
- Data remains available after browser refresh or tab close

### 8. 🐘 PHP Backend Demo (`backend.php`)
- Demonstrates a simple server-side form submission
- Shows how student data would be inserted/read from a MySQL database
- Includes dummy student table rendered via PHP loops
- Displays a code snippet showing how database connection would work in a real project

---

## 🚀 How to Run

### Option 1 — Run `index.html` directly (No server needed)
1. Open Windows Explorer and go to the `FSMD` folder
2. Double-click `index.html`
3. It will open in your default browser
4. All features work without any server

### Option 2 — Run `backend.php` (Requires PHP server)
1. Install **XAMPP** or **WAMP** on your system
2. Copy the `FSMD` folder into:
   - XAMPP → `C:\xampp\htdocs\FSMD\`
   - WAMP  → `C:\wamp64\www\FSMD\`
3. Start Apache from XAMPP/WAMP control panel
4. Open your browser and go to:
   ```
   http://localhost/FSMD/backend.php
   ```

---

## 🛠️ Technologies Used

| Technology   | Purpose                            |
|--------------|------------------------------------|
| HTML5        | Page structure and layout          |
| CSS3         | Styling, dark mode, responsive UI  |
| JavaScript   | Logic, DOM manipulation, LocalStorage |
| PHP (basic)  | Server-side demo (form handling)   |
| LocalStorage | Client-side data persistence       |

---

## 📌 JavaScript Concepts Used

- Arrays of objects (`students[]`, `assignments[]`)
- `forEach()`, `sort()`, `splice()`, `filter()`
- `getElementById()`, `innerHTML`, `innerText`
- `JSON.stringify()` / `JSON.parse()` for LocalStorage
- Object as dictionary (`attendanceLog`, `submissions`)
- Event handling via `onclick`, `oninput`
- Modal popup (show/hide with `style.display`)

---

## 📖 How to Use (Step-by-Step)

### ➤ Taking Attendance
1. Go to **Attendance** tab
2. Add students using the top form
3. Set the total number of classes held (e.g. `30`)
4. Select a date from the **📅 date picker** (today's date is pre-filled)
5. Click **"Take Attendance for This Date"**
6. Mark each student as **✔ Present** or **✘ Absent**
7. Repeat for different dates by changing the date and clicking again

### ➤ Managing Assignments
1. Go to **Assignments** tab
2. Enter the assignment title and due date, click **Add Assignment**
3. A submission table appears for each assignment
4. Click **✔ Mark Submitted** to record that a student submitted
5. Enter marks out of 10 and click **Save**

### ➤ Checking Performance
1. Go to **Performance** tab
2. Click **Add/Edit Marks** button next to a student
3. Enter marks out of 100 in the popup
4. Grade is automatically calculated and shown
5. Use the **Search** box to find a specific student
6. Click **Sort by Marks** to arrange the list

### ➤ Viewing a Student's Full Report
1. Go to **Student View** tab
2. Select a student from the dropdown
3. View their attendance log, assignment submissions, and grade

---

## ⚠️ Known Limitations

- Data is stored in browser's LocalStorage — not shared across devices
- No real database connection (PHP file is only a demo)
- No login/authentication system
- Designed for a single subject/faculty only

---

## 🎓 About This Project

This project was developed as a **BCA college mini project** to demonstrate practical knowledge of frontend web development including HTML, CSS, JavaScript, and basic PHP concepts.

It is meant to simulate a real-world use case of a faculty managing one subject's student data without needing a full backend setup.

---

## 📷 Pages at a Glance

| Page           | What it does                                      |
|----------------|---------------------------------------------------|
| Dashboard      | Summary cards + class performance overview        |
| Attendance     | Date-wise P/A marking + overall summary           |
| Assignments    | Add & track assignment submissions + marks        |
| Performance    | View/edit marks, grades, sort & search students   |
| Student View   | Full individual student report with log           |

---

## 📃 License

This project is made for educational purposes only. Free to use and modify for college projects.
