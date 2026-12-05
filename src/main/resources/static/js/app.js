const API = "/api/v1/patients";
const PAGE_SIZE = 10;

let patients = [];
let filteredPatients = [];
let currentPage = 1;
let sortKey = "patientId";
let sortDirection = "asc";
let editingId = null;
let deletingId = null;
let reportRows = [];
let reportPage = 1;
let reportTitle = "";

const patientModal = new bootstrap.Modal(document.getElementById("patientModal"));
const deleteModal = new bootstrap.Modal(document.getElementById("deleteModal"));
const reportModal = new bootstrap.Modal(document.getElementById("reportModal"));
const toast = new bootstrap.Toast(document.getElementById("appToast"), { delay: 5000 });

const $ = (id) => document.getElementById(id);
const today = () => new Date().toISOString().slice(0, 10);

function showToast(message, isError = false) {
  $("toastMessage").textContent = message;
  $("appToast").classList.toggle("text-bg-danger", isError);
  $("appToast").classList.toggle("text-bg-success", !isError);
  toast.show();
}

function showServerError() {
  showToast("Something went wrong. Try again.", true);
}

function ageFromDob(dob) {
  if (!dob) return "";
  const birth = new Date(`${dob}T00:00:00`);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function displayDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Request failed.");
    error.validationErrors = data.validationErrors || {};
    throw error;
  }
  return data;
}

async function loadPatients() {
  $("tableMessage").classList.remove("d-none");
  $("emptyState").classList.add("d-none");
  try {
    patients = await apiRequest(API);
    $("totalCount").textContent = `Total Patients: ${patients.length}`;
    applySearchAndSort();
  } catch (error) {
    showServerError();
  } finally {
    $("tableMessage").classList.add("d-none");
  }
}

function applySearchAndSort() {
  const term = $("searchInput").value.trim().toLowerCase();
  filteredPatients = patients.filter(p =>
    String(p.patientId).includes(term) || (p.patientName || "").toLowerCase().includes(term)
  );
  filteredPatients.sort((a, b) => {
    let av = sortKey === "age" ? ageFromDob(a.dob) : a[sortKey];
    let bv = sortKey === "age" ? ageFromDob(b.dob) : b[sortKey];
    if (sortKey === "patientId" || sortKey === "age") {
      av = Number(av); bv = Number(bv);
      return (av - bv) * (sortDirection === "asc" ? 1 : -1);
    }
    const result = String(av ?? "").localeCompare(String(bv ?? ""), undefined, { numeric: true, sensitivity: "base" });
    return result * (sortDirection === "asc" ? 1 : -1);
  });
  currentPage = 1;
  renderPatients();
  updateSortIndicators();
}

function updateSortIndicators() {
  document.querySelectorAll(".sort-button").forEach(button => {
    const span = button.querySelector("span");
    span.textContent = button.dataset.sort === sortKey ? (sortDirection === "asc" ? "↑" : "↓") : "";
  });
}

function renderPatients() {
  const body = $("patientTableBody");
  body.innerHTML = "";
  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = filteredPatients.slice(start, start + PAGE_SIZE);

  if (patients.length === 0 || (rows.length === 0 && $("searchInput").value.trim() === "")) {
    $("emptyState").classList.remove("d-none");
    $("emptyDescription").textContent = "Add a patient to get started.";
    $("emptyAddBtn").classList.remove("d-none");
    $("patientTableBody").closest("table").classList.add("d-none");
  } else if (rows.length === 0) {
    $("emptyState").classList.remove("d-none");
    $("emptyDescription").textContent = "Try another Patient ID or name.";
    $("emptyState").querySelector("h3").textContent = "No matching patients found";
    $("emptyAddBtn").classList.add("d-none");
    $("patientTableBody").closest("table").classList.add("d-none");
  } else {
    $("emptyState").classList.add("d-none");
    $("patientTableBody").closest("table").classList.remove("d-none");
    rows.forEach(p => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.patientId}</td>
        <td class="truncate-cell" title="${escapeHtml(p.patientName)}">${escapeHtml(p.patientName)}</td>
        <td>${ageFromDob(p.dob)}</td>
        <td>${escapeHtml(p.gender)}</td>
        <td>${displayDate(p.admissionDate)}</td>
        <td class="truncate-cell" title="${escapeHtml(p.ailment)}">${escapeHtml(p.ailment)}</td>
        <td class="truncate-cell" title="${escapeHtml(p.assignedDoctor)}">${escapeHtml(p.assignedDoctor)}</td>
        <td class="text-nowrap">
          <button class="action-btn action-edit" data-edit="${p.patientId}">Update</button>
          <button class="action-btn action-delete" data-delete="${p.patientId}">Delete</button>
        </td>`;
      body.appendChild(tr);
    });
  }
  $("pageInfo").textContent = `Page ${currentPage} of ${totalPages}`;
  $("prevPage").disabled = currentPage <= 1;
  $("nextPage").disabled = currentPage >= totalPages;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[ch]);
}

function clearFormErrors() {
  ["patientName", "dob", "admissionDate", "ailment", "assignedDoctor",
   "ailmentOther", "assignedDoctorOther"].forEach(id => {
    $(id).classList.remove("is-invalid");
  });
  document.querySelectorAll('input[name="gender"]').forEach(radio => radio.classList.remove("is-invalid"));
  ["patientName", "dob", "gender", "admissionDate", "ailment", "assignedDoctor"].forEach(id => {
    $(`${id}Error`).textContent = "";
  });
  $("formError").classList.add("d-none");
}

function updateOtherField(selectId, otherId) {
  const isOther = $(selectId).value === "Other";
  $(otherId).classList.toggle("d-none", !isOther);
  $(otherId).required = isOther;
  if (!isOther) {
    $(otherId).value = "";
    $(otherId).classList.remove("is-invalid");
  }
}

function setDropdownValue(selectId, otherId, value) {
  const select = $(selectId);
  const match = Array.from(select.options).find(option =>
    option.value && option.value !== "Other" &&
    option.value.toLowerCase() === String(value || "").toLowerCase()
  );
  if (match) {
    select.value = match.value;
    $(otherId).value = "";
  } else if (value) {
    select.value = "Other";
    $(otherId).value = value;
  } else {
    select.value = "";
    $(otherId).value = "";
  }
  updateOtherField(selectId, otherId);
}

function selectedOrOther(selectId, otherId) {
  return $(selectId).value === "Other" ? $(otherId).value.trim() : $(selectId).value.trim();
}

$("ailment").addEventListener("change", () => updateOtherField("ailment", "ailmentOther"));
$("assignedDoctor").addEventListener("change", () => updateOtherField("assignedDoctor", "assignedDoctorOther"));

// Allow only English letters and single spaces between name parts while typing.
$("patientName").addEventListener("keydown", event => {
  const editingKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Home", "End", "Tab"];
  if (editingKeys.includes(event.key) || event.ctrlKey || event.metaKey) return;

  if (/^[A-Za-z]$/.test(event.key)) return;

  if (event.key === " ") {
    const input = event.currentTarget;
    const cursor = input.selectionStart;
    if (cursor > 0 && input.value[cursor - 1] !== " ") return;
  }

  event.preventDefault();
});

// Also filter pasted or dropped text, so invalid characters never remain in the field.
$("patientName").addEventListener("input", event => {
  const input = event.currentTarget;
  const cursor = input.selectionStart;
  const cleaned = input.value
    .replace(/[^A-Za-z ]/g, "")
    .replace(/^ +/g, "")
    .replace(/ {2,}/g, " ");
  if (input.value !== cleaned) {
    input.value = cleaned;
    input.setSelectionRange(Math.min(cursor, cleaned.length), Math.min(cursor, cleaned.length));
  }
  input.classList.remove("is-invalid");
  $("patientNameError").textContent = "";
});

// Do not keep a space at the end of the completed name.
$("patientName").addEventListener("blur", event => {
  event.currentTarget.value = event.currentTarget.value.trim();
});

function getSelectedGender() {
  return document.querySelector('input[name="gender"]:checked')?.value || "";
}

function setFieldError(field, message) {
  if (field === "gender") {
    document.querySelectorAll('input[name="gender"]').forEach(radio => radio.classList.add("is-invalid"));
    $("genderError").textContent = message;
    return;
  }
  const el = $(field);
  if (!el) return;
  el.classList.add("is-invalid");
  $(`${field}Error`).textContent = message;
}

async function openAddModal() {
  editingId = null;
  $("patientForm").reset();
  updateOtherField("ailment", "ailmentOther");
  updateOtherField("assignedDoctor", "assignedDoctorOther");
  clearFormErrors();
  $("patientModalTitle").textContent = "Add Patient";
  $("savePatientBtn").textContent = "Save Patient";
  $("patientId").value = "Loading...";
  $("admissionDate").max = today();
  $("dob").max = today();
  patientModal.show();
  try {
    // Read the next value from MySQL's AUTO_INCREMENT endpoint.
    const nextId = await apiRequest(`${API}/next-id`);
    $("patientId").value = nextId;
  } catch (error) {
    $("patientId").value = "Unavailable";
    showToast("Could not load the next Patient ID. Please check the server connection.", true);
  }
}

async function openEditModal(id) {
  const patient = patients.find(p => p.patientId === id);
  if (!patient) return;
  editingId = id;
  $("patientForm").reset();
  clearFormErrors();
  $("patientModalTitle").textContent = "Update Patient";
  $("savePatientBtn").textContent = "Update Patient";
  $("patientId").value = patient.patientId;
  $("patientName").value = patient.patientName;
  $("dob").value = patient.dob;
  const genderRadio = document.querySelector(`input[name="gender"][value="${CSS.escape(patient.gender)}"]`);
  if (genderRadio) genderRadio.checked = true;
  $("admissionDate").value = patient.admissionDate;
  setDropdownValue("ailment", "ailmentOther", patient.ailment);
  setDropdownValue("assignedDoctor", "assignedDoctorOther", patient.assignedDoctor);
  $("admissionDate").max = today();
  $("dob").max = today();
  patientModal.show();
}

function validateForm() {
  clearFormErrors();
  let valid = true;
  const fields = ["patientName", "dob", "gender", "admissionDate", "ailment", "assignedDoctor"];
  fields.forEach(field => {
    const value = field === "ailment" ? selectedOrOther("ailment", "ailmentOther")
      : field === "assignedDoctor" ? selectedOrOther("assignedDoctor", "assignedDoctorOther")
      : field === "gender" ? getSelectedGender()
      : $(field).value.trim();
    if (!value) {
      setFieldError(field, `${field === "dob" ? "Date of birth" : field === "admissionDate" ? "Admission date" : field === "assignedDoctor" ? "Doctor assignment" : field.replace(/[A-Z]/g, m => " " + m.toLowerCase())} is required.`);
      if (field === "ailment" && $("ailment").value === "Other") $("ailmentOther").classList.add("is-invalid");
      if (field === "assignedDoctor" && $("assignedDoctor").value === "Other") $("assignedDoctorOther").classList.add("is-invalid");
      valid = false;
    }
  });
  if ($("dob").value && $("dob").value > today()) {
    setFieldError("dob", "Date of birth cannot be in the future."); valid = false;
  }
  if ($("admissionDate").value && $("admissionDate").value > today()) {
    setFieldError("admissionDate", "Admission date cannot be in the future."); valid = false;
  }
  if ($("dob").value && $("admissionDate").value && $("dob").value > $("admissionDate").value) {
    setFieldError("dob", "Date of birth cannot be after admission date."); valid = false;
  }
  const patientName = $("patientName").value.trim();
  if (patientName && !/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(patientName)) {
    setFieldError("patientName", "Patient name must contain alphabets only. Numbers and special characters are not allowed.");
    valid = false;
  }
  if (!valid) $("formError").classList.remove("d-none");
  return valid;
}

$("patientForm").addEventListener("submit", async event => {
  event.preventDefault();
  $("patientName").value = $("patientName").value.trim();
  if (!validateForm()) return;
  const payload = {
    patientName: $("patientName").value.trim(),
    dob: $("dob").value,
    gender: getSelectedGender(),
    admissionDate: $("admissionDate").value,
    ailment: selectedOrOther("ailment", "ailmentOther"),
    assignedDoctor: selectedOrOther("assignedDoctor", "assignedDoctorOther")
  };
  $("savePatientBtn").disabled = true;
  try {
    const url = editingId ? `${API}/${editingId}` : API;
    const wasEditing = editingId !== null;
    await apiRequest(url, { method: wasEditing ? "PUT" : "POST", body: JSON.stringify(payload) });
    allowPatientModalClose = true;
    patientModal.hide();
    showToast(wasEditing ? "Patient updated successfully." : "Patient added successfully.");
    await loadPatients();
  } catch (error) {
    if (error.validationErrors && Object.keys(error.validationErrors).length) {
      Object.entries(error.validationErrors).forEach(([field, message]) => setFieldError(field, message));
      $("formError").classList.remove("d-none");
    } else showToast(error.message || "Something went wrong. Try again.", true);
  } finally {
    $("savePatientBtn").disabled = false;
  }
});

function askDelete(id) {
  const patient = patients.find(p => p.patientId === id);
  if (!patient) return;
  deletingId = id;
  $("deletePatientDetails").textContent = `Patient ID: ${patient.patientId} — ${patient.patientName}`;
  deleteModal.show();
}

$("confirmDeleteBtn").addEventListener("click", async () => {
  if (!deletingId) return;
  $("confirmDeleteBtn").disabled = true;
  try {
    await apiRequest(`${API}/${deletingId}`, { method: "DELETE" });
    deleteModal.hide();
    showToast("Patient deleted successfully.");
    await loadPatients();
  } catch (error) { showToast(error.message || "Something went wrong. Try again.", true); }
  finally { $("confirmDeleteBtn").disabled = false; deletingId = null; }
});

async function generateReport(title, url) {
  reportTitle = title;
  $("reportModalTitle").textContent = title;
  $("reportLoading").classList.remove("d-none");
  $("reportEmpty").classList.add("d-none");
  $("reportTableWrap").classList.add("d-none");
  reportModal.show();
  try {
    reportRows = await apiRequest(url);
    reportPage = 1;
    renderReport();
  } catch (error) {
    reportModal.hide();
    showToast(error.message || "Something went wrong. Try again.", true);
  } finally { $("reportLoading").classList.add("d-none"); }
}

function renderReport() {
  const body = $("reportTableBody");
  body.innerHTML = "";
  const pages = Math.max(1, Math.ceil(reportRows.length / PAGE_SIZE));
  reportPage = Math.min(reportPage, pages);
  const rows = reportRows.slice((reportPage - 1) * PAGE_SIZE, reportPage * PAGE_SIZE);
  if (!reportRows.length) {
    $("reportEmpty").classList.remove("d-none");
    $("reportTableWrap").classList.add("d-none");
  } else {
    $("reportEmpty").classList.add("d-none");
    $("reportTableWrap").classList.remove("d-none");
    rows.forEach(p => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${p.patientId}</td><td>${escapeHtml(p.patientName)}</td><td>${ageFromDob(p.dob)}</td><td>${escapeHtml(p.gender)}</td><td>${displayDate(p.admissionDate)}</td><td class="truncate-cell" title="${escapeHtml(p.ailment)}">${escapeHtml(p.ailment)}</td><td class="truncate-cell" title="${escapeHtml(p.assignedDoctor)}">${escapeHtml(p.assignedDoctor)}</td>`;
      body.appendChild(tr);
    });
  }
  $("reportPageInfo").textContent = `Page ${reportPage} of ${pages}`;
  $("reportPrev").disabled = reportPage <= 1;
  $("reportNext").disabled = reportPage >= pages;
}

$("dateReportBtn").addEventListener("click", () => {
  const start = $("reportStart").value, end = $("reportEnd").value;
  if (!start || !end) return showToast("Please select both report dates.", true);
  if (start > end) return showToast("Start date cannot be after end date.", true);
  const params = new URLSearchParams({ start, end });
  generateReport("Admissions by Date", `${API}/reports/admissions?${params}`);
});
function selectedReportValue(selectId, otherId) {
  return $(selectId).value === "Other" ? $(otherId).value.trim() : $(selectId).value.trim();
}

$("reportAilment").addEventListener("change", () => updateOtherField("reportAilment", "reportAilmentOther"));
$("reportDoctor").addEventListener("change", () => updateOtherField("reportDoctor", "reportDoctorOther"));

$("ailmentReportBtn").addEventListener("click", () => {
  const ailment = selectedReportValue("reportAilment", "reportAilmentOther");
  if (!ailment) return showToast("Please select an ailment.", true);
  generateReport("Report by Ailment", `${API}/reports/ailment?${new URLSearchParams({ ailment })}`);
});
$("doctorReportBtn").addEventListener("click", () => {
  const doctor = selectedReportValue("reportDoctor", "reportDoctorOther");
  if (!doctor) return showToast("Please select a doctor name.", true);
  generateReport("Report by Doctor", `${API}/reports/doctor?${new URLSearchParams({ doctor })}`);
});

document.querySelectorAll(".sort-button").forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.sort;
    if (sortKey === key) sortDirection = sortDirection === "asc" ? "desc" : "asc";
    else { sortKey = key; sortDirection = "asc"; }
    applySearchAndSort();
  });
});

$("searchInput").addEventListener("input", applySearchAndSort);
$("clearSearchBtn").addEventListener("click", () => { $("searchInput").value = ""; applySearchAndSort(); });
$("refreshBtn").addEventListener("click", loadPatients);
$("addPatientBtn").addEventListener("click", openAddModal);
$("emptyAddBtn").addEventListener("click", openAddModal);
$("patientTableBody").addEventListener("click", event => {
  const edit = event.target.closest("[data-edit]");
  const del = event.target.closest("[data-delete]");
  if (edit) openEditModal(Number(edit.dataset.edit));
  if (del) askDelete(Number(del.dataset.delete));
});
$("prevPage").addEventListener("click", () => { if (currentPage > 1) { currentPage--; renderPatients(); } });
$("nextPage").addEventListener("click", () => {
  const pages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  if (currentPage < pages) { currentPage++; renderPatients(); }
});
$("reportPrev").addEventListener("click", () => { if (reportPage > 1) { reportPage--; renderReport(); } });
$("reportNext").addEventListener("click", () => {
  if (reportPage < Math.ceil(reportRows.length / PAGE_SIZE)) { reportPage++; renderReport(); }
});

// Warn before closing a form if the user has changed any values.
let formInitialState = "";
let allowPatientModalClose = false;
function serializeForm() {
  return ["patientName", "dob", "gender", "admissionDate", "ailment", "ailmentOther",
    "assignedDoctor", "assignedDoctorOther"].map(id => $(id).value).join("|");
}
$("patientModal").addEventListener("shown.bs.modal", () => { formInitialState = serializeForm(); });
$("patientModal").addEventListener("hide.bs.modal", event => {
  if (allowPatientModalClose) {
    allowPatientModalClose = false;
    return;
  }
  if (serializeForm() !== formInitialState && !window.confirm("You have unsaved changes. Are you sure you want to close?")) {
    event.preventDefault();
  }
});

loadPatients();
