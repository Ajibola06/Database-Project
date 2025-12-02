<?php
include 'config.php';

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    
    if ($action === 'getPatients') {
        $sql = "SELECT p.*, u.Email 
                FROM Patient p 
                LEFT JOIN Users u ON p.UserID = u.UserID 
                ORDER BY p.PatientID";
        $result = $conn->query($sql);
        
        $patients = [];
        while($row = $result->fetch_assoc()) {
            $patients[] = $row;
        }
        echo json_encode($patients);
    }
    
    elseif ($action === 'getSessions') {
        $sql = "SELECT vs.*, p.FullName as PatientName, p.PhoneNumber, p.Email as PatientEmail,
                       s.Name as StaffName, d.DrugName, tp.ProgramName
                FROM VisitSession vs
                LEFT JOIN Patient p ON vs.PatientID = p.PatientID
                LEFT JOIN StaffTherapist s ON vs.StaffID = s.StaffID  
                LEFT JOIN Drug d ON vs.DrugID = d.DrugID
                LEFT JOIN TreatmentProgram tp ON vs.ProgramID = tp.ProgramID
                ORDER BY vs.VisitDate DESC 
                LIMIT 10";
        
        $result = $conn->query($sql);
        $sessions = [];
        while($row = $result->fetch_assoc()) {
            $sessions[] = $row;
        }
        echo json_encode($sessions);
    }
    
    elseif ($action === 'getDrugs') {
        $result = $conn->query("SELECT * FROM Drug ORDER BY DrugID");
        $drugs = [];
        while($row = $result->fetch_assoc()) {
            $drugs[] = $row;
        }
        echo json_encode($drugs);
    }
}
?>