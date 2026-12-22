// ==========================================
// OCMS - STUDENT AND ADMIN DASHBOARD
// Connected with Spring Boot + MySQL
// ==========================================

const API_URL = "http://localhost:8080/api/complaints";

// ==========================================
// COMMON FUNCTIONS
// ==========================================

// Prevent HTML injection
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char];
  });
}

// Get response message safely
async function getResponseData(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

// Display status badge
function getStatusBadge(status) {
  const classes = {
    Pending: "status-pending",
    "In Progress": "status-progress",
    Resolved: "status-resolved",
    Rejected: "status-rejected",
  };

  return `
        <span class="status-badge ${classes[status] || "status-pending"}">
            ${escapeHTML(status || "Pending")}
        </span>
    `;
}

// Format complaint date
function formatComplaintDate(complaint) {
  const dateValue =
    complaint.createdAt || complaint.submittedAt || complaint.date;

  if (!dateValue) {
    return "N/A";
  }

  const date = new Date(dateValue);

  if (isNaN(date.getTime())) {
    return escapeHTML(dateValue);
  }

  return date.toLocaleDateString("en-IN");
}

// ==========================================
// STUDENT STATISTICS
// ==========================================

function updateStudentStatistics(complaints) {
  const total = complaints.length;

  const pending = complaints.filter(
    (complaint) => complaint.status === "Pending",
  ).length;

  const resolved = complaints.filter(
    (complaint) => complaint.status === "Resolved",
  ).length;

  const totalElement = document.querySelector("#studentTotal");
  const pendingElement = document.querySelector("#studentPending");
  const resolvedElement = document.querySelector("#studentResolved");

  if (totalElement) {
    totalElement.textContent = total;
  }

  if (pendingElement) {
    pendingElement.textContent = pending;
  }

  if (resolvedElement) {
    resolvedElement.textContent = resolved;
  }
}

// ==========================================
// ADMIN STATISTICS
// ==========================================

function updateAdminStatistics(complaints) {
  const total = complaints.length;

  const pending = complaints.filter(
    (complaint) => complaint.status === "Pending",
  ).length;

  const inProgress = complaints.filter(
    (complaint) => complaint.status === "In Progress",
  ).length;

  const resolved = complaints.filter(
    (complaint) => complaint.status === "Resolved",
  ).length;

  const totalElement = document.querySelector("#adminTotal");
  const pendingElement = document.querySelector("#adminPending");

  const progressElement =
    document.querySelector("#adminInProgress") ||
    document.querySelector("#adminProgress");

  const resolvedElement = document.querySelector("#adminResolved");

  if (totalElement) {
    totalElement.textContent = total;
  }

  if (pendingElement) {
    pendingElement.textContent = pending;
  }

  if (progressElement) {
    progressElement.textContent = inProgress;
  }

  if (resolvedElement) {
    resolvedElement.textContent = resolved;
  }
}

// ==========================================
// STUDENT DASHBOARD
// ==========================================

// Load student complaints from Spring Boot
async function loadStudentComplaints() {
  const studentEmail = localStorage.getItem("studentEmail");

  const tableBody = document.querySelector("#studentComplaintTable");

  if (!tableBody) {
    return;
  }

  if (!studentEmail) {
    tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    Please set your registered student email.
                </td>
            </tr>
        `;
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/student?email=${encodeURIComponent(studentEmail)}`,
    );

    const complaints = await getResponseData(response);

    if (!response.ok) {
      throw new Error(
        complaints.message || "Unable to fetch student complaints",
      );
    }

    if (!Array.isArray(complaints)) {
      throw new Error("Invalid complaint data received from server.");
    }

    // Update student statistics
    updateStudentStatistics(complaints);

    // Display complaint history
    if (complaints.length === 0) {
      tableBody.innerHTML = `
                <tr>
                    <td colspan="6">
                        No complaints submitted yet.
                    </td>
                </tr>
            `;

      return;
    }

    tableBody.innerHTML = complaints
      .map((complaint) => {
        const complaintId = complaint.complaintId ?? complaint.id ?? "N/A";

        const remarks =
          complaint.adminRemarks ?? complaint.remarks ?? "No remarks yet";

        return `
                <tr>
                    <td>${escapeHTML(complaintId)}</td>

                    <td>${escapeHTML(complaint.title)}</td>

                    <td>${escapeHTML(complaint.category)}</td>

                    <td>${formatComplaintDate(complaint)}</td>

                    <td>${getStatusBadge(complaint.status)}</td>

                    <td>${escapeHTML(remarks)}</td>
                </tr>
            `;
      })
      .join("");
  } catch (error) {
    console.error("Student complaint error:", error);

    tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load complaints. Please try again.
                </td>
            </tr>
        `;
  }
}

// ==========================================
// SUBMIT NEW COMPLAINT
// ==========================================

const complaintForm = document.querySelector("#complaintForm");

if (complaintForm) {
  complaintForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = document.querySelector("#complaintTitle").value.trim();

    const category = document.querySelector("#complaintCategory").value;

    const description = document
      .querySelector("#complaintDescription")
      .value.trim();

    const studentEmail = localStorage.getItem("studentEmail");

    const message = document.querySelector("#complaintMessage");

    if (!studentEmail) {
      message.textContent = "Please register and set your student email first.";

      message.style.color = "red";

      return;
    }

    const complaintData = {
      title: title,
      category: category,
      description: description,
    };

    try {
      message.style.color = "blue";
      message.textContent = "Submitting complaint...";

      const response = await fetch(
        `${API_URL}?studentEmail=${encodeURIComponent(studentEmail)}`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(complaintData),
        },
      );

      const result = await getResponseData(response);

      if (!response.ok) {
        throw new Error(result.message || "Complaint submission failed.");
      }

      message.style.color = "green";

      message.textContent =
        result.message || "Complaint submitted successfully!";

      complaintForm.reset();

      // Refresh complaint history and statistics
      await loadStudentComplaints();
    } catch (error) {
      console.error("Complaint submission error:", error);

      message.style.color = "red";
      message.textContent = error.message;
    }
  });
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

let adminComplaintsCache = [];

// Display admin complaints
function displayAdminComplaints() {
  const tableBody = document.querySelector("#adminComplaintTable");

  if (!tableBody) {
    return;
  }

  const searchInput = document.querySelector("#adminSearch");
  const statusInput = document.querySelector("#adminStatusFilter");

  const search = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const statusFilter = statusInput ? statusInput.value : "All";

  const filteredComplaints = adminComplaintsCache.filter((complaint) => {
    const studentName = complaint.student?.fullName || "Student";

    const complaintId = String(complaint.complaintId ?? complaint.id ?? "");

    const matchesSearch =
      (complaint.title || "").toLowerCase().includes(search) ||
      studentName.toLowerCase().includes(search) ||
      complaintId.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (filteredComplaints.length === 0) {
    tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    No complaints found.
                </td>
            </tr>
        `;

    return;
  }

  tableBody.innerHTML = filteredComplaints
    .map((complaint) => {
      const id = complaint.complaintId;

      const studentName = complaint.student?.fullName || "Student";

      const remarks = complaint.adminRemarks ?? complaint.remarks ?? "";

      return `
            <tr>

                <td>${escapeHTML(id)}</td>

                <td>${escapeHTML(studentName)}</td>

                <td>${escapeHTML(complaint.title)}</td>

                <td>${escapeHTML(complaint.category)}</td>

                <td>${formatComplaintDate(complaint)}</td>

                <td>${getStatusBadge(complaint.status)}</td>

                <td>
                    ${escapeHTML(remarks || "No remarks")}
                </td>

                <td>

                    <select
                        class="admin-status-select"
                        id="status-${escapeHTML(id)}">

                        <option value="Pending"
                            ${complaint.status === "Pending" ? "selected" : ""}>
                            Pending
                        </option>

                        <option value="In Progress"
                            ${complaint.status === "In Progress" ? "selected" : ""}>
                            In Progress
                        </option>

                        <option value="Resolved"
                            ${complaint.status === "Resolved" ? "selected" : ""}>
                            Resolved
                        </option>

                        <option value="Rejected"
                            ${complaint.status === "Rejected" ? "selected" : ""}>
                            Rejected
                        </option>

                    </select>

                    <input
                        type="text"
                        class="admin-remark-input"
                        id="remarks-${escapeHTML(id)}"
                        placeholder="Enter remarks"
                        maxlength="300"
                        value="${escapeHTML(remarks)}"
                    >

                    <button
                        class="admin-update-btn"
                        onclick="updateComplaint(${Number(id)})">
                        Update
                    </button>

                </td>

            </tr>
        `;
    })
    .join("");
}

// Load all complaints for admin
async function loadAdminComplaints() {
  const tableBody = document.querySelector("#adminComplaintTable");

  if (!tableBody) {
    return;
  }

  try {
    const response = await fetch(API_URL);

    const complaints = await getResponseData(response);

    if (!response.ok) {
      throw new Error(complaints.message || "Unable to fetch complaints");
    }

    if (!Array.isArray(complaints)) {
      throw new Error("Invalid complaint data received.");
    }

    adminComplaintsCache = complaints;

    // Update admin statistics
    updateAdminStatistics(complaints);

    // Display complaints
    displayAdminComplaints();
  } catch (error) {
    console.error("Admin complaint error:", error);

    tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    Unable to load complaints.
                </td>
            </tr>
        `;
  }
}

// ==========================================
// ADMIN UPDATE COMPLAINT STATUS
// ==========================================

async function updateComplaint(id) {
  const statusElement = document.querySelector(`#status-${id}`);

  const remarksElement = document.querySelector(`#remarks-${id}`);

  if (!statusElement || !remarksElement) {
    return;
  }

  const status = statusElement.value;

  const remarks = remarksElement.value.trim();

  try {
    const response = await fetch(`${API_URL}/${id}/status`, {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        status: status,
        remarks: remarks,
      }),
    });

    const result = await getResponseData(response);

    if (!response.ok) {
      throw new Error(result.message || "Unable to update complaint.");
    }

    const message = document.querySelector("#adminMessage");

    if (message) {
      message.style.color = "green";
      message.textContent = result.message || "Complaint updated successfully!";
    } else {
      alert("Complaint updated successfully!");
    }

    // Reload admin complaints and statistics
    await loadAdminComplaints();
  } catch (error) {
    console.error("Update complaint error:", error);

    alert(error.message || "Server connection failed.");
  }
}

// ==========================================
// SEARCH AND FILTER
// ==========================================

const adminSearch = document.querySelector("#adminSearch");

const adminFilter = document.querySelector("#adminStatusFilter");

if (adminSearch) {
  adminSearch.addEventListener("input", displayAdminComplaints);
}

if (adminFilter) {
  adminFilter.addEventListener("change", displayAdminComplaints);
}

// ==========================================
// LOAD DASHBOARD DATA
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
  console.log("OCMS Dashboard Loaded Successfully!");

  // Student dashboard
  if (document.querySelector("#studentComplaintTable")) {
    loadStudentComplaints();
  }

  // Admin dashboard
  if (document.querySelector("#adminComplaintTable")) {
    loadAdminComplaints();
  }
});


function filterAdminComplaints() {

    const searchInput = document
        .querySelector("#complaintSearch")
        .value.toLowerCase();

    const selectedStatus = document
        .querySelector("#statusFilter")
        .value;

    const rows = document.querySelectorAll(
        "#adminComplaintTable tr"
    );

    rows.forEach(row => {

        const rowText = row.textContent.toLowerCase();

        const matchesSearch = rowText.includes(searchInput);

        const statusCell = row.children[4]?.textContent.trim();

        const matchesStatus =
            selectedStatus === "All" ||
            statusCell === selectedStatus;

        row.style.display =
            matchesSearch && matchesStatus ? "" : "none";
    });
}


document.addEventListener("DOMContentLoaded", () => {

    const searchInput = document.querySelector("#complaintSearch");
    const statusFilter = document.querySelector("#statusFilter");

    if (searchInput) {
        searchInput.addEventListener(
            "input",
            filterAdminComplaints
        );
    }

    if (statusFilter) {
        statusFilter.addEventListener(
            "change",
            filterAdminComplaints
        );
    }

});
