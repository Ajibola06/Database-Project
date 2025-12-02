// Authentication Management
const API_BASE = 'http://localhost/drugabusedb/api/'; // UPDATE THIS PATH!

function showSignup() {
    document.getElementById('loginSection').classList.remove('active');
    document.getElementById('signupSection').classList.add('active');
}

function showLogin() {
    document.getElementById('signupSection').classList.remove('active');
    document.getElementById('loginSection').classList.add('active');
}

function toggleSignupFields() {
    const userType = document.getElementById('signupUserType').value;
    document.getElementById('patientFields').classList.add('hidden');
    document.getElementById('staffFields').classList.add('hidden');
    
    if (userType === 'patient') {
        document.getElementById('patientFields').classList.remove('hidden');
    } else if (userType === 'staff') {
        document.getElementById('staffFields').classList.remove('hidden');
    }
}

// Handle Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const loginData = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value,
        userType: document.getElementById('userType').value
    };

    try {
        const response = await fetch(API_BASE + 'auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData)
        });

        const result = await response.json();
        
        if (result.success) {
            localStorage.setItem('userToken', result.token);
            localStorage.setItem('userType', result.userType);
            localStorage.setItem('userName', result.name);
            window.location.href = 'dashboard.html';
        } else {
            alert('Login failed: ' + result.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Network error. Please try again.');
    }
});

// Handle Signup
document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userType = document.getElementById('signupUserType').value;
    const signupData = {
        email: document.getElementById('signupEmail').value,
        password: document.getElementById('signupPassword').value,
        userType: userType
    };

    // Add type-specific data
    if (userType === 'patient') {
        signupData.fullName = document.getElementById('patientName').value;
        signupData.phone = document.getElementById('patientPhone').value;
        signupData.dateOfBirth = document.getElementById('patientDOB').value;
        signupData.gender = document.getElementById('patientGender').value;
    } else if (userType === 'staff') {
        signupData.fullName = document.getElementById('staffName').value;
        signupData.department = document.getElementById('staffDepartment').value;
        signupData.phone = document.getElementById('staffPhone').value;
    }

    try {
        const response = await fetch(API_BASE + 'auth.php?action=signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(signupData)
        });

        const result = await response.json();
        
        if (result.success) {
            alert('Account created successfully! Please login.');
            showLogin();
        } else {
            alert('Signup failed: ' + result.message);
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert('Network error. Please try again.');
    }
});