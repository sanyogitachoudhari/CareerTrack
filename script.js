// ===================================
// 1. GET HTML ELEMENTS
// ===================================

const applicationForm = document.getElementById("application-form");
const applicationList = document.getElementById("application-list");

const totalApplications = document.getElementById("total-applications");
const totalInterviews = document.getElementById("total-interviews");
const totalOffers = document.getElementById("total-offers");

const companyInput = document.getElementById("company");
const roleInput = document.getElementById("role");
const dateInput = document.getElementById("date");
const statusInput = document.getElementById("status");

const submitButton = applicationForm.querySelector(
    'button[type="submit"]'
);


// ===================================
// 2. LOCAL STORAGE
// ===================================

const STORAGE_KEY = "careerTrackApplications";

let applications = [];

let editingId = null;


// Load saved applications
function loadApplications() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        applications = savedData ? JSON.parse(savedData) : [];

        if (!Array.isArray(applications)) {
            applications = [];
        }

    } catch (error) {

        console.error("Error loading applications:", error);

        applications = [];

    }

}


// Save applications
function saveApplications() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(applications)
    );

}


// ===================================
// 3. DISPLAY APPLICATIONS
// ===================================

function displayApplications() {

    applicationList.innerHTML = "";

    // Get search text
    const searchText = document.getElementById("search-input")
        .value.toLowerCase().trim();

    // Get selected status
    const selectedStatus = document.getElementById("filter-status").value;

    // Search and filter
    const filteredApplications = applications.filter(function(app) {

        const matchesSearch =
            app.company.toLowerCase().includes(searchText) ||
            app.role.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            app.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    // Display matching applications
    filteredApplications.forEach(function(app) {

        const row = document.createElement("tr");

        const companyCell = document.createElement("td");
        companyCell.textContent = app.company;

        const roleCell = document.createElement("td");
        roleCell.textContent = app.role;

        const dateCell = document.createElement("td");
        dateCell.textContent = app.date;

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.textContent = app.status;
        statusBadge.className = "status-badge " + app.status.toLowerCase();

        statusCell.appendChild(statusBadge);

        const actionCell = document.createElement("td");
        const viewButton = document.createElement("button");

viewButton.textContent = "View";

viewButton.addEventListener("click", function() {

    document.getElementById("modal-details").innerHTML = `
        <p><strong>Company:</strong> ${app.company}</p>
        <p><strong>Role:</strong> ${app.role}</p>
        <p><strong>Date:</strong> ${app.date}</p>
        <p><strong>Follow-up Date:</strong> ${app.followupDate || "Not set"}</p>
        <p><strong>Status:</strong> ${app.status}</p>
    `;

    document.getElementById("details-modal").style.display = "flex";

});
actionCell.appendChild(viewButton);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            editApplication(app.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteApplication(app.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(companyCell);
        row.appendChild(roleCell);
        row.appendChild(dateCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        applicationList.appendChild(row);

    });
    // Show message when no applications are found
if (filteredApplications.length === 0) {

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    cell.colSpan = 5;

    cell.textContent = "No applications found!";

    cell.style.textAlign = "center";

    row.appendChild(cell);

    applicationList.appendChild(row);

}
// Update displayed application count
const count = filteredApplications.length;

document.getElementById("application-count").textContent =
    "Showing " + count + " applications";

    updateStatistics();
    displayFollowUpReminders();

}
// 4. UPDATE DASHBOARD STATISTICS
// ===================================





function updateStatistics() {

    totalApplications.textContent = applications.length;

    document.getElementById("total-applied").textContent =
        applications.filter(app => app.status === "Applied").length;

    totalInterviews.textContent =
        applications.filter(app => app.status === "Interview").length;

    document.getElementById("total-selected").textContent =
        applications.filter(app => app.status === "Selected").length;

    document.getElementById("total-rejected").textContent =
        applications.filter(app => app.status === "Rejected").length;


}



// ===================================
// 5. ADD OR UPDATE APPLICATION
// ===================================

applicationForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const company = companyInput.value.trim();
    const role = roleInput.value.trim();
    const date = dateInput.value;
    const status = statusInput.value;

    if (!company || !role || !date) {
        alert("Please fill in all required fields.");
        return;
    }

    if (editingId !== null) {

        // Update existing application

        applications = applications.map(function(app) {

            if (app.id === editingId) {

                return {
    ...app,
    company: company,
    role: role,
    date: date,
    followupDate: document.getElementById("followup-date").value,
    status: status
};

            }

            return app;

        });

        editingId = null;

        submitButton.textContent = "Save Application";

    } else {

        // Add new application

        const newApplication = {

            id: Date.now(),

            company: company,
            role: role,
            date: date,
            followupDate: document.getElementById("followup-date").value,
            status: status

        };

        applications.push(newApplication);

    }

    saveApplications();

    displayApplications();

    applicationForm.reset();

});


// ===================================
// 6. EDIT APPLICATION
// ===================================

function editApplication(id) {

    const app = applications.find(function(item) {

        return item.id === id;

    });

    if (!app) return;

    companyInput.value = app.company;
    roleInput.value = app.role;
    dateInput.value = app.date;
    document.getElementById("followup-date").value = app.followupDate || "";  
    statusInput.value = app.status;

    editingId = id;

    submitButton.textContent = "Update Application";

    applicationForm.scrollIntoView({
        behavior: "smooth"
    });

}


// ===================================
// 7. DELETE APPLICATION
// ===================================

function deleteApplication(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this application?"
    );

    if (!confirmDelete) return;

    applications = applications.filter(function(app) {

        return app.id !== id;

    });

    saveApplications();

    displayApplications();

    if (editingId === id) {

        editingId = null;

        applicationForm.reset();

        submitButton.textContent = "Save Application";

    }

}


// ===================================
// 8. INITIALIZE APPLICATION
// ===================================
// Search event
document.getElementById("search-input")
    .addEventListener("input", displayApplications);

// Filter event
document.getElementById("filter-status")
    .addEventListener("change", displayApplications);

// Load saved data and display
loadApplications();
displayApplications();
document.getElementById("clear-filters")
    .addEventListener("click", function() {

        document.getElementById("search-input").value = "";

        document.getElementById("filter-status").value = "All";

        displayApplications();

    });
// Mobile Sidebar Toggle

const menuToggle = document.getElementById("menu-toggle");

const sidebar = document.querySelector(".sidebar");

menuToggle.addEventListener("click", function() {

    sidebar.classList.toggle("active");

});
// Profile functionality


// ===================================
// PROFILE FUNCTIONALITY
// ===================================


// ===================================
// PROFILE FUNCTIONALITY

// ===================================
// Profile functionality

const profileForm = document.getElementById("profile-form");

// Display saved profile
function displayProfile(profile) {

    const display = document.getElementById("profile-display");

    display.innerHTML = `
        <h3>Saved Profile</h3>
        <p><strong>Full Name:</strong> ${profile.name}</p>
        <p><strong>Course:</strong> ${profile.course}</p>
        <p><strong>Year:</strong> ${profile.year}</p>
        <p><strong>Career Goal:</strong> ${profile.goal}</p>
    `;
}

// Load saved profile
function loadProfile() {

    const savedProfile = localStorage.getItem("careerTrackProfile");

    if (savedProfile) {

        const profile = JSON.parse(savedProfile);

        document.getElementById("profile-name").value = profile.name;
        document.getElementById("profile-course").value = profile.course;
        document.getElementById("profile-year").value = profile.year;
        document.getElementById("profile-goal").value = profile.goal;

        displayProfile(profile);
    }
}

// Save profile
profileForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const profile = {

        name: document.getElementById("profile-name").value,
        course: document.getElementById("profile-course").value,
        year: document.getElementById("profile-year").value,
        goal: document.getElementById("profile-goal").value

    };

    localStorage.setItem("careerTrackProfile", JSON.stringify(profile));

    displayProfile(profile);

    alert("Profile saved successfully!");

});

// Load profile when page opens
loadProfile();
// Reset Profile
const resetProfileButton = document.getElementById("reset-profile");

resetProfileButton.addEventListener("click", function() {
    localStorage.removeItem("careerTrackProfile");

    profileForm.reset();

    document.getElementById("profile-display").innerHTML = "";

    alert("Profile reset successfully!");
});

// Close application details popup



// ===================================
// CLOSE APPLICATION DETAILS POPUP
// ===================================


// =================================== 
// FOLLOW-UP REMINDERS
// ===================================

function displayFollowUpReminders() {

    const reminderList = document.getElementById("reminder-list");

    reminderList.innerHTML = "";

    const today = new Date();
    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const reminders = applications.filter(function(app) {
        return app.followupDate && app.followupDate !== "";
    });

    if (reminders.length === 0) {
        reminderList.textContent = "No reminders yet. Add a follow-up date to an application.";
        return;
    }

    reminders.forEach(function(app) {

        const item = document.createElement("div");

        const company = document.createElement("strong");
        company.textContent = app.company;

        const date = document.createElement("p");
        date.textContent = "Follow-up: " + app.followupDate;

        const status = document.createElement("p");

        if (app.followupDate < todayString) {
            status.textContent = "Overdue";
            status.style.color = "red";
        } else if (app.followupDate === todayString) {
            status.textContent = "Due Today";
            status.style.color = "#d97706";
        } else {
            status.textContent = "Upcoming";
            status.style.color = "green";
        }

        item.appendChild(company);
        item.appendChild(date);
        item.appendChild(status);

        reminderList.appendChild(item);

    });
}

// ===================================
// SCHOLARSHIP TRACKER
// ===================================


// ===================================
// SCHOLARSHIP TRACKER
// ===================================

let scholarships = JSON.parse(
    localStorage.getItem("careerTrackScholarships")
) || [];

const scholarshipForm = document.getElementById("scholarship-form");
let editingScholarshipId = null;


function displayScholarships() {
    document.getElementById("total-scholarships").textContent = scholarships.length;
document.getElementById("scholarships-applied").textContent =
    scholarships.filter(s => s.status === "Applied").length;
    document.getElementById("scholarships-not-applied").textContent =
    scholarships.filter(s => s.status === "Not Applied").length;
document.getElementById("scholarships-approved").textContent =
    scholarships.filter(s => s.status === "Approved").length;
    document.getElementById("scholarships-rejected").textContent =
    scholarships.filter(s => s.status === "Rejected").length;
    document.getElementById("dashboard-total-scholarships").textContent =
    scholarships.length;

document.getElementById("dashboard-scholarships-applied").textContent =
    scholarships.filter(s => s.status === "Applied").length;

document.getElementById("dashboard-scholarships-approved").textContent =
    scholarships.filter(s => s.status === "Approved").length;

document.getElementById("dashboard-scholarships-rejected").textContent =
    scholarships.filter(s => s.status === "Rejected").length;
    document.getElementById("dashboard-scholarships-not-applied").textContent =
    scholarships.filter(s => s.status === "Not Applied").length;

    const scholarshipList = document.getElementById("scholarship-list");

    scholarshipList.innerHTML = "";


    if (scholarships.length === 0) {
        scholarshipList.textContent = "No scholarships added yet.";
        return;
    }

    const searchText = document.getElementById("scholarship-search")
    .value.trim().toLowerCase();

const selectedStatus = document.getElementById("scholarship-filter").value;

const filteredScholarships = scholarships.filter(function(s) {
    const matchesName = s.name.toLowerCase().includes(searchText);
    const matchesStatus = selectedStatus === "All" || s.status === selectedStatus;

    return matchesName && matchesStatus;
});
if (filteredScholarships.length === 0) {
    scholarshipList.textContent = "No matching scholarships found.";
    displayScholarshipAlerts();
    return;
}
filteredScholarships.forEach(function(scholarship) {

        const item = document.createElement("div");
        item.className = "profile-card";

        const name = document.createElement("h3");
        name.textContent = scholarship.name;

        const deadline = document.createElement("p");
        deadline.textContent = "Deadline: " + scholarship.deadline;

        const status = document.createElement("p");
        status.textContent = "Status: " + scholarship.status;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete this scholarship?"
            );

            if (!confirmDelete) return;

            scholarships = scholarships.filter(function(s) {
                return s.id !== scholarship.id;
            });

            localStorage.setItem(
                "careerTrackScholarships",
                JSON.stringify(scholarships)
            );

            displayScholarships();
        });

        item.appendChild(name);
        item.appendChild(deadline);
        item.appendChild(status);
        const documents = document.createElement("p");

documents.textContent = "Documents: " +
    Object.entries(scholarship.documents || {})
    .filter(([key, value]) => value)
    .map(([key]) => key)
    .join(", ");

item.appendChild(documents);
const editButton = document.createElement("button");
editButton.textContent = "Edit";

editButton.addEventListener("click", function() {
    editScholarship(scholarship.id);
});

item.appendChild(editButton);
        item.appendChild(deleteButton);

               scholarshipList.appendChild(item);
    });

    displayScholarshipAlerts();
}




// Add scholarship

// Add or update scholarship
scholarshipForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const scholarship = {
        id: editingScholarshipId ?? Date.now(),
        name: document.getElementById("scholarship-name").value.trim(),
        deadline: document.getElementById("scholarship-deadline").value,
        status: document.getElementById("scholarship-status").value,
        documents: {
            incomeCertificate: document.getElementById("income-certificate").checked,
            marksheet: document.getElementById("marksheet").checked,
            bankPassbook: document.getElementById("bank-passbook").checked,
            photo: document.getElementById("photo").checked
        }
    };

    if (editingScholarshipId !== null) {
        scholarships = scholarships.map(function(item) {
            return item.id === editingScholarshipId ? scholarship : item;
        });
    } else {
        scholarships.push(scholarship);
    }

    localStorage.setItem("careerTrackScholarships", JSON.stringify(scholarships));

    editingScholarshipId = null;
    document.getElementById("cancel-scholarship-edit").hidden = true;
    scholarshipForm.reset();
    scholarshipForm.querySelector('button[type="submit"]').textContent =
        "Add Scholarship";

    displayScholarships();
    displayScholarshipAlerts();
});

// Display saved scholarships
function displayScholarshipAlerts() {
    const alertBox = document.getElementById("scholarship-alerts");
    alertBox.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    scholarships.forEach(function(scholarship) {
        const deadline = new Date(scholarship.deadline + "T00:00:00");
        const daysLeft = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        const message = document.createElement("p");

        if (daysLeft < 0) {
            message.textContent =
                scholarship.name + " - Deadline has passed!";
        } else if (daysLeft === 0) {
            message.textContent =
                scholarship.name + " - Deadline is today!";
        } else if (daysLeft <= 7) {
            message.textContent =
                scholarship.name + " - Only " + daysLeft + " days left!";
        }

        if (daysLeft <= 7) {
            alertBox.appendChild(message);
        }
    });

    if (alertBox.innerHTML === "") {
        alertBox.textContent = "No urgent scholarship deadlines.";
    }
}
function editScholarship(id) {
    const scholarship = scholarships.find(s => s.id === id);
    if (!scholarship) return;

    editingScholarshipId = id;

    document.getElementById("scholarship-name").value = scholarship.name;
    document.getElementById("scholarship-deadline").value = scholarship.deadline;
    document.getElementById("scholarship-status").value = scholarship.status;

    const docs = scholarship.documents || {};
    document.getElementById("income-certificate").checked = !!docs.incomeCertificate;
    document.getElementById("marksheet").checked = !!docs.marksheet;
    document.getElementById("bank-passbook").checked = !!docs.bankPassbook;
    document.getElementById("photo").checked = !!docs.photo;

    scholarshipForm.querySelector('button[type="submit"]').textContent =
        "Update Scholarship";

    document.getElementById("cancel-scholarship-edit").hidden = false;
    scholarshipForm.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("cancel-scholarship-edit").hidden = true;
displayScholarships();


document.getElementById("scholarship-search")
    .addEventListener("input", displayScholarships);

document.getElementById("scholarship-filter")
    .addEventListener("change", displayScholarships);
