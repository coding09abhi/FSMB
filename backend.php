<?php
// backend.php - Simple PHP demo file
// This is just to show server-side concept
// In real project we would connect to MySQL database here

// just to show PHP is working
$page_title = "Faculty Subject Management - Backend Demo";
$college_name = "XYZ College of Arts & Science";

// dummy student data - in real project this comes from database
$dummy_students = array(
    array("name" => "Rahul Sharma",   "marks" => 78, "attendance" => 85),
    array("name" => "Priya Patel",    "marks" => 62, "attendance" => 70),
    array("name" => "Amit Kumar",     "marks" => 45, "attendance" => 60),
    array("name" => "Sneha Gupta",    "marks" => 90, "attendance" => 92),
    array("name" => "Ravi Verma",     "marks" => 38, "attendance" => 55),
);

// simple grade function - same logic as JavaScript side
function getGrade($marks) {
    if ($marks >= 75) return "A";
    else if ($marks >= 60) return "B";
    else if ($marks >= 45) return "C";
    else return "F";
}

// handle simple form submission
$message = "";
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = isset($_POST['student_name']) ? htmlspecialchars(trim($_POST['student_name'])) : '';
    $marks = isset($_POST['marks']) ? intval($_POST['marks']) : 0;

    // basic validation
    if (empty($name)) {
        $message = "Error: Student name is required!";
    } else if ($marks < 0 || $marks > 100) {
        $message = "Error: Marks must be between 0 and 100!";
    } else {
        $grade = getGrade($marks);
        // in real project: INSERT INTO students (name, marks) VALUES (...)
        $message = "Success! Student '$name' added with marks $marks/100 and grade $grade.";
        $message .= " (Note: Not saved to database - this is just a demo)";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Backend Demo - FSMD</title>
    <style>
        /* simple styling for backend demo page */
        body {
            font-family: Arial, sans-serif;
            background: #f0f2f5;
            padding: 20px;
            color: #333;
        }

        .wrapper {
            max-width: 750px;
            margin: 0 auto;
            background: white;
            padding: 25px;
            border-radius: 6px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }

        h2 {
            color: #2c3e70;
            border-bottom: 2px solid #2c3e70;
            padding-bottom: 6px;
            margin-bottom: 15px;
        }

        h3 {
            color: #555;
            margin-top: 20px;
            margin-bottom: 10px;
        }

        .info-box {
            background: #eef2ff;
            border-left: 4px solid #2c3e70;
            padding: 10px 15px;
            margin-bottom: 20px;
            font-size: 14px;
        }

        form {
            background: #f9f9f9;
            border: 1px solid #ddd;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }

        form label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
            font-size: 14px;
        }

        form input {
            width: 100%;
            padding: 8px 10px;
            margin-bottom: 12px;
            border: 1px solid #ccc;
            border-radius: 4px;
            font-size: 14px;
            box-sizing: border-box;
        }

        form button {
            background: #2c3e70;
            color: white;
            border: none;
            padding: 9px 20px;
            font-size: 14px;
            border-radius: 4px;
            cursor: pointer;
        }

        form button:hover {
            background: #1a2d5a;
        }

        .msg-success {
            background: #d4edda;
            color: #155724;
            padding: 10px 15px;
            border-radius: 4px;
            margin-bottom: 15px;
            font-size: 14px;
        }

        .msg-error {
            background: #f8d7da;
            color: #721c24;
            padding: 10px 15px;
            border-radius: 4px;
            margin-bottom: 15px;
            font-size: 14px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }

        table th {
            background: #2c3e70;
            color: white;
            padding: 9px 12px;
            text-align: left;
        }

        table td {
            padding: 8px 12px;
            border-bottom: 1px solid #e0e0e0;
        }

        table tr:nth-child(even) {
            background: #f7f8fc;
        }

        .grade-A { color: #27ae60; font-weight: bold; }
        .grade-B { color: #2980b9; font-weight: bold; }
        .grade-C { color: #e67e22; font-weight: bold; }
        .grade-F { color: #e74c3c; font-weight: bold; }

        .back-link {
            display: inline-block;
            margin-top: 15px;
            color: #2c3e70;
            text-decoration: none;
            font-size: 14px;
        }

        .back-link:hover {
            text-decoration: underline;
        }

        .code-note {
            background: #f0f0f0;
            border: 1px solid #ccc;
            padding: 10px 12px;
            font-family: monospace;
            font-size: 13px;
            border-radius: 4px;
            margin-top: 10px;
        }
    </style>
</head>
<body>
<div class="wrapper">

    <h2><?php echo $page_title; ?></h2>
    <p style="font-size:13px; color:#888; margin-bottom:15px;"><?php echo $college_name; ?></p>

    <!-- info box explaining what this page is -->
    <div class="info-box">
        <b>Note:</b> This is a basic PHP demonstration page. In a real setup, this backend would connect to a 
        MySQL database to store and retrieve student data. For now, it just shows how server-side PHP would work.
    </div>

    <!-- show message after form submit -->
    <?php if (!empty($message)): ?>
        <?php if (strpos($message, 'Error') === 0): ?>
            <div class="msg-error"><?php echo $message; ?></div>
        <?php else: ?>
            <div class="msg-success"><?php echo $message; ?></div>
        <?php endif; ?>
    <?php endif; ?>

    <!-- simple form to demonstrate POST submission -->
    <h3>Add Student (Demo Form)</h3>
    <form method="POST" action="">
        <label>Student Name:</label>
        <input type="text" name="student_name" placeholder="Enter student name" 
               value="<?php echo isset($_POST['student_name']) ? htmlspecialchars($_POST['student_name']) : ''; ?>">

        <label>Marks (out of 100):</label>
        <input type="number" name="marks" min="0" max="100" placeholder="Enter marks"
               value="<?php echo isset($_POST['marks']) ? intval($_POST['marks']) : ''; ?>">

        <button type="submit">Submit (Server Side Demo)</button>
    </form>

    <!-- dummy student table -->
    <h3>Sample Student Data (would come from database)</h3>
    <table>
        <thead>
            <tr>
                <th>#</th>
                <th>Student Name</th>
                <th>Marks</th>
                <th>Attendance %</th>
                <th>Grade</th>
            </tr>
        </thead>
        <tbody>
            <?php
            // loop through dummy data using foreach
            foreach ($dummy_students as $index => $student) {
                $grade = getGrade($student['marks']);
                $gradeClass = "grade-" . $grade;
                
                // highlight low attendance rows
                $rowStyle = $student['attendance'] < 75 ? 'style="background:#ffeaea;"' : '';
                
                echo "<tr $rowStyle>";
                echo "<td>" . ($index + 1) . "</td>";
                echo "<td>" . $student['name'] . "</td>";
                echo "<td>" . $student['marks'] . "/100</td>";
                echo "<td>" . $student['attendance'] . "%</td>";
                echo "<td><span class='$gradeClass'>$grade</span></td>";
                echo "</tr>";
            }
            ?>
        </tbody>
    </table>

    <!-- how it would connect to database -->
    <h3>How Database Connection Would Work</h3>
    <div class="code-note">
        // Connect to MySQL (not active in this demo)<br>
        $conn = mysqli_connect("localhost", "root", "", "fsmd_db");<br><br>

        // Query to get students<br>
        $result = mysqli_query($conn, "SELECT * FROM students");<br><br>

        // Loop through results<br>
        while ($row = mysqli_fetch_assoc($result)) {<br>
        &nbsp;&nbsp;&nbsp;&nbsp;echo $row['name'] . " - " . $row['marks'];<br>
        }
    </div>

    <a href="index.html" class="back-link">&larr; Back to Main Dashboard</a>

</div>
</body>
</html>
