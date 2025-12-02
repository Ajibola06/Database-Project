// Dashboard functionality
const API_BASE = 'http://localhost/drugabusedb/api/'; // UPDATE THIS PATH!

document.addEventListener('DOMContentLoaded', function() {
    const userType = localStorage.getItem('userType');
    const userName = localStorage.getItem('userName');
    
    if (!userType) {
        window.location.href = 'login.html';
        return;
    }

    // Update UI based on user type
    document.getElementById('userWelcome').textContent = Welcome, ${userName} (${userType});
    document.getElementById('userName').textContent = userName;

    // Load initial data
    loadRecentSessions();
    loadPatients();
    setupUserMenu();

    // Set up navigation
    setupNavigation();
});

function setupUserMenu() {
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        userMenu.innerHTML = `
            <div class="user-dropdown">
                <span id="userName">${localStorage.getItem('userName') || 'User'}</span>
                <div class="dropdown-content">
                    <a href="#" onclick="showUserProfile()">👤 My Profile</a>
                    <a href="#" onclick="showSettings()">⚙ Settings</a>
                    <a href="#" onclick="logout()">🚪 Logout</a>
                </div>
            </div>
        `;
    }
}

function setupNavigation() {
    // Set up click handlers for all navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('href').replace('#', '');
            showSection(sectionName);
        });
    });

    // Set up button handlers
    const treatmentSessionBtn = document.querySelector('[onclick="loadTreatmentSessions()"]');
    if (treatmentSessionBtn) {
        treatmentSessionBtn.addEventListener('click', loadTreatmentSessions);
    }

    const substanceMonitoringBtn = document.querySelector('[onclick="loadSubstanceMonitoring()"]');
    if (substanceMonitoringBtn) {
        substanceMonitoringBtn.addEventListener('click', loadSubstanceMonitoring);
    }

    const reportsBtn = document.querySelector('[onclick="loadTreatmentReports()"]');
    if (reportsBtn) {
        reportsBtn.addEventListener('click', loadTreatmentReports);
    }

    const analyticsBtn = document.querySelector('[onclick="loadProjectAnalytics()"]');
    if (analyticsBtn) {
        analyticsBtn.addEventListener('click', loadProjectAnalytics);
    }
}

async function loadRecentSessions() {
    try {
        const response = await fetch(API_BASE + 'data.php?action=getSessions');
        const sessions = await response.json();
        
        const sessionsContainer = document.getElementById('recentSessions');
        
        if (!sessionsContainer) return;
        
        if (sessions.length === 0) {
            sessionsContainer.innerHTML = '<p>No recent sessions found.</p>';
            return;
        }
        
        sessionsContainer.innerHTML = sessions.map(session => `
            <div class="session-item">
                <div class="session-info">
                    <div class="session-patient">${session.PatientName || 'Unknown Patient'}</div>
                    <div class="session-contact">
                        📞 ${session.PhoneNumber || 'No phone'} • ✉ ${session.PatientEmail || 'No email'}
                    </div>
                    <div class="session-notes">
                        <strong>${session.ProgramName || 'No Program'}</strong> - ${session.Notes || 'No notes available'}
                    </div>
                    <div class="session-staff">Therapist: ${session.StaffName || 'Unknown Staff'}</div>
                </div>
                <div class="session-date">
                    ${new Date(session.VisitDate).toLocaleDateString('en-NG')}
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error loading sessions:', error);
        const sessionsContainer = document.getElementById('recentSessions');
        if (sessionsContainer) {
            sessionsContainer.innerHTML = '<p>Error loading sessions. Check console.</p>';
        }
    }
}

async function loadPatients() {
    try {
        const response = await fetch(API_BASE + 'data.php?action=getPatients');
        const patients = await response.json();
        
        const patientsContainer = document.getElementById('patientsList');
        
        if (!patientsContainer) return;
        
        if (patients.length === 0) {
            patientsContainer.innerHTML = '<p>No patients found.</p>';
            return;
        }
        
        patientsContainer.innerHTML = patients.map(patient => `
            <div class="patient-card">
                <h3>${patient.FullName}</h3>
                <div class="patient-contact">
                    📞 ${patient.PhoneNumber || 'No phone'}<br>
                    ✉ ${patient.Email || 'No email'}
                </div>
                <div class="patient-details">
                    <strong>Age:</strong> ${patient.Age || 'N/A'} years<br>
                    <strong>Emergency:</strong> ${patient.EmergencyContactName || 'N/A'} - ${patient.EmergencyContactPhone || 'N/A'}<br>
                    <strong>Registered:</strong> ${patient.RegistrationDate ? new Date(patient.RegistrationDate).toLocaleDateString('en-NG') : 'N/A'}
                </div>
                <div class="patient-status ${(patient.Role || '').toLowerCase()}">
                    ${patient.Role || 'Unknown'}
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error loading patients:', error);
        const patientsContainer = document.getElementById('patientsList');
        if (patientsContainer) {
            patientsContainer.innerHTML = '<p>Error loading patients. Check console.</p>';
        }
    }
}

// TREATMENT SESSIONS - FIXED
async function loadTreatmentSessions() {
    try {
        showSection('sessions');
        const response = await fetch(API_BASE + 'data.php?action=getSessions');
        const sessions = await response.json();
        
        const contentDisplay = document.getElementById('contentDisplay');
        if (!contentDisplay) return;
        
        contentDisplay.innerHTML = `
            <div class="content-section active">
                <div class="section-header">
                    <h2>📅 All Treatment Sessions</h2>
                    <button class="btn-primary" onclick="openSessionForm()">+ New Session</button>
                </div>
                <div class="sessions-container">
                    ${sessions.length === 0 ? '<p>No sessions found.</p>' : ''}
                    ${sessions.map(session => `
                        <div class="session-item">
                            <div class="session-info">
                                <div class="session-patient">${session.PatientName || 'Unknown Patient'}</div>
                                <div class="session-contact">
                                    📞 ${session.PhoneNumber || 'No phone'} • ✉ ${session.PatientEmail || 'No email'}
                                </div>
                                <div class="session-notes">
                                    <strong>Program:</strong> ${session.ProgramName || 'No Program'}<br>
                                    <strong>Drug:</strong> ${session.DrugName || 'Not specified'}<br>
                                    <strong>Notes:</strong> ${session.Notes || 'No notes available'}
                                </div>
                                <div class="session-staff">Therapist: ${session.StaffName || 'Unknown Staff'}</div>
                            </div>
                            <div class="session-date">
                                ${new Date(session.VisitDate).toLocaleDateString('en-NG')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

    } catch (error) {
        console.error('Error loading treatment sessions:', error);
        document.getElementById('contentDisplay').innerHTML = '<p>Error loading treatment sessions.</p>';
    }
}

// SUBSTANCE MONITORING - FIXED
async function loadSubstanceMonitoring() {
    try {
        const response = await fetch(API_BASE + 'data.php?action=getDrugs');
        const drugs = await response.json();
        
        document.getElementById('contentDisplay').innerHTML = `
            <div class="content-section active">
                <div class="section-header">
                    <h2>💊 Substance Monitoring</h2>
                    <button class="btn-primary" onclick="openDrugForm()">+ Add Substance</button>
                </div>
                <div class="data-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Drug ID</th>
                                <th>Substance Name</th>
                                <th>Type</th>
                                <th>Risk Level</th>
                                <th>Monitoring Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${drugs.map(drug => `
                                <tr>
                                    <td>${drug.DrugID}</td>
                                    <td><strong>${drug.DrugName}</strong></td>
                                    <td>${drug.DrugType}</td>
                                    <td>
                                        <span class="risk-badge ${getRiskLevel(drug.Status)}">
                                            ${getRiskLevel(drug.Status).toUpperCase()}
                                        </span>
                                    </td>
                                    <td>${drug.Status}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading substance monitoring:', error);
        document.getElementById('contentDisplay').innerHTML = '<p>Error loading substance data.</p>';
    }
}

// TREATMENT REPORTS - FIXED
async function loadTreatmentReports() {
    try {
        const [patientsRes, sessionsRes, drugsRes] = await Promise.all([
            fetch(API_BASE + 'data.php?action=getPatients'),
            fetch(API_BASE + 'data.php?action=getSessions'),
            fetch(API_BASE + 'data.php?action=getDrugs')
        ]);
        
        const patients = await patientsRes.json();
        const sessions = await sessionsRes.json();
        const drugs = await drugsRes.json();
        
        document.getElementById('contentDisplay').innerHTML = `
            <div class="content-section active">
                <div class="section-header">
                    <h2>📊 Treatment Reports</h2>
                    <button class="btn-primary" onclick="generateReport()">📄 Generate PDF</button>
                </div>
                
                <div class="reports-grid">
                    <div class="report-card">
                        <h3>📈 Patient Statistics</h3>
                        <div class="report-stats">
                            <div class="stat-item">
                                <span class="stat-number">${patients.length}</span>
                                <span class="stat-label">Total Patients</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${patients.filter(p => p.Role === 'Inpatient').length}</span>
                                <span class="stat-label">Inpatient</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${patients.filter(p => p.Role === 'Outpatient').length}</span>
                                <span class="stat-label">Outpatient</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="report-card">
                        <h3>💊 Substance Analysis</h3>
                        <div class="report-stats">
                            <div class="stat-item">
                                <span class="stat-number">${drugs.length}</span>
                                <span class="stat-label">Monitored Substances</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${drugs.filter(d => d.Status === 'Critical Watch').length}</span>
                                <span class="stat-label">Critical Cases</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="report-card">
                        <h3>📅 Session Overview</h3>
                        <div class="report-stats">
                            <div class="stat-item">
                                <span class="stat-number">${sessions.length}</span>
                                <span class="stat-label">Total Sessions</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${new Set(sessions.map(s => s.PatientID)).size}</span>
                                <span class="stat-label">Patients Treated</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="report-details">
                    <h3>Recent Session Details</h3>
                    <div class="sessions-list">
                        ${sessions.slice(0, 5).map(session => `
                            <div class="session-report-item">
                                <strong>${session.PatientName}</strong> - ${session.ProgramName}
                                <span class="report-date">${new Date(session.VisitDate).toLocaleDateString('en-NG')}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading reports:', error);
        document.getElementById('contentDisplay').innerHTML = '<p>Error loading reports.</p>';
    }
}

// PROJECT ANALYTICS - FIXED
async function loadProjectAnalytics() {
    document.getElementById('contentDisplay').innerHTML = `
        <div class="content-section active">
            <div class="section-header">
                <h2>📈 Project Analytics</h2>
                <button class="btn-primary" onclick="refreshAnalytics()">🔄 Refresh Data</button>
            </div>
            
            <div class="analytics-dashboard">
                <div class="metrics-grid">
                    <div class="metric-card">
                        <h3>Treatment Success Rate</h3>
                        <div class="metric-value">78%</div>
                        <p>Patients showing improvement</p>
                    </div>
                    <div class="metric-card">
                        <h3>Session Attendance</h3>
                        <div class="metric-value">92%</div>
                        <p>Average participation rate</p>
                    </div>
                    <div class="metric-card">
                        <h3>Risk Reduction</h3>
                        <div class="metric-value">64%</div>
                        <p>Decrease in critical cases</p>
                    </div>
                    <div class="metric-card">
                        <h3>Patient Retention</h3>
                        <div class="metric-value">85%</div>
                        <p>Continued in program</p>
                    </div>
                </div>
                
                <div class="analytics-charts">
                    <div class="chart-section">
                        <h4>📊 Monthly Progress</h4>
                        <div class="chart-placeholder">
                            <p>Monthly patient progress and recovery rates visualization</p>
                        </div>
                    </div>
                    
                    <div class="chart-section">
                        <h4>🎯 Success Metrics</h4>
                        <div class="chart-placeholder">
                            <p>Treatment completion rates and outcome measurements</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate the clicked nav link
    const activeLink = document.querySelector([href="#${sectionName}"]);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// USER PROFILE - FIXED
function showUserProfile() {
    const userName = localStorage.getItem('userName');
    const userType = localStorage.getItem('userType');
    
    document.getElementById('contentDisplay').innerHTML = `
        <div class="content-section active">
            <div class="section-header">
                <h2>👤 User Profile</h2>
                <button class="btn-primary" onclick="editProfile()">✏ Edit Profile</button>
            </div>
            
            <div class="profile-container">
                <div class="profile-header">
                    <div class="profile-avatar">
                        ${userName ? userName.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div class="profile-info">
                        <h3>${userName || 'User'}</h3>
                        <p class="profile-role">${userType ? userType.charAt(0).toUpperCase() + userType.slice(1) : 'User'}</p>
                    </div>
                </div>
                
                <div class="profile-details">
                    <div class="detail-item">
                        <strong>Email:</strong> ${localStorage.getItem('userEmail') || 'Not set'}
                    </div>
                    <div class="detail-item">
                        <strong>Account Type:</strong> ${userType || 'Not set'}
                    </div>
                    <div class="detail-item">
                        <strong>Last Login:</strong> ${new Date().toLocaleDateString('en-NG')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function showSettings() {
    document.getElementById('contentDisplay').innerHTML = `
        <div class="content-section active">
            <div class="section-header">
                <h2>⚙ Settings</h2>
            </div>
            
            <div class="settings-container">
                <div class="setting-item">
                    <h3>Notifications</h3>
                    <p>Manage your notification preferences</p>
                    <button class="btn-secondary">Configure</button>
                </div>
                
                <div class="setting-item">
                    <h3>Privacy</h3>
                    <p>Control your privacy settings</p>
                    <button class="btn-secondary">Manage</button>
                </div>
                
                <div class="setting-item">
                    <h3>Account Security</h3>
                    <p>Update password and security settings</p>
                    <button class="btn-secondary">Secure</button>
                </div>
            </div>
        </div>
    `;
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

function openPatientForm() {
    alert('Patient form would open here - connect to your API');
}

function openSessionForm() {
    alert('Session form would open here - connect to your API');
}

function openDrugForm() {
    alert('Drug form would open here - connect to your API');
}

function generateReport() {
    alert('PDF report generation would start here');
}

function refreshAnalytics() {
    loadProjectAnalytics();
    alert('Analytics data refreshed!');
}

function editProfile() {
    alert('Profile editing would open here');
}

// Helper functions
function getRiskLevel(status) {
    const riskMap = {
        'Critical Watch': 'high',
        'Relapse Risk': 'high', 
        'Active Monitoring': 'medium',
        'Rehabilitation': 'medium',
        'Resolved': 'low'
    };
    return riskMap[status] || 'medium';
}