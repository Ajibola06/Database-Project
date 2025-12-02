<?php
include 'config.php';

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($action === 'login') {
        $email = $conn->real_escape_string($input['email']);
        $password = $input['password']; // In real system, you'd hash this
        
        $sql = "SELECT u.*, p.FullName as name, p.PatientID, s.StaffID 
                FROM Users u 
                LEFT JOIN Patient p ON u.UserID = p.UserID 
                LEFT JOIN StaffTherapist s ON u.UserID = s.UserID 
                WHERE u.Email = '$email' AND u.Password = '$password' AND u.IsActive = 1";
        
        $result = $conn->query($sql);
        
        if ($result->num_rows > 0) {
            $user = $result->fetch_assoc();
            echo json_encode([
                "success" => true,
                "message" => "Login successful",
                "userType" => $user['UserType'],
                "name" => $user['name'] ?? $user['Email'],
                "token" => base64_encode($user['Email'])
            ]);
        } else {
            echo json_encode(["success" => false, "message" => "Invalid email or password"]);
        }
    }
    
    elseif ($action === 'signup') {
        $email = $conn->real_escape_string($input['email']);
        $password = $input['password']; // Hash in production
        $userType = $conn->real_escape_string($input['userType']);
        
        // Check if email exists
        $check_sql = "SELECT UserID FROM Users WHERE Email = '$email'";
        if ($conn->query($check_sql)->num_rows > 0) {
            echo json_encode(["success" => false, "message" => "Email already exists"]);
            exit;
        }
        
        // Insert into Users
        $insert_sql = "INSERT INTO Users (Email, Password, UserType) VALUES ('$email', '$password', '$userType')";
        if ($conn->query($insert_sql)) {
            $userID = $conn->insert_id;
            
            // Insert into specific table based on user type
            if ($userType === 'patient') {
                $fullName = $conn->real_escape_string($input['fullName']);
                $phone = $conn->real_escape_string($input['phone']);
                
                // Get next PatientID
                $max_sql = "SELECT MAX(PatientID) as max_id FROM Patient";
                $max_result = $conn->query($max_sql);
                $max_row = $max_result->fetch_assoc();
                $next_patient_id = ($max_row['max_id'] ?? 0) + 1;
                
                $patient_sql = "INSERT INTO Patient (PatientID, UserID, FullName, PhoneNumber, RegistrationDate) 
                               VALUES ($next_patient_id, $userID, '$fullName', '$phone', CURDATE())";
                $conn->query($patient_sql);
            }
            
            echo json_encode(["success" => true, "message" => "Account created successfully"]);
        } else {
            echo json_encode(["success" => false, "message" => "Registration failed"]);
        }
    }
}
?>