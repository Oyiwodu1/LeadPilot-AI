const $ = (id) => document.getElementById(id);
const dialog = $("leadDialog");
let leads = [];
let toastTimer;

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function statusClass(status) {
  if (status === "Strong fit") return "";
  if (status === "Possible fit") return "possible";
  if (status === "Not a fit") return "notfit";
  return "review";
}

async function loadLeads() {
  const params = new URLSearchParams();
  if ($("searchInput").value.trim()) params.set("search", $("searchInput").value.trim());
  if ($("statusFilter").value) params.set("fit_status", $("statusFilter").value);

  try {
    const response = await fetch(`/api/leads?${params}`);
    if (!response.ok) throw new Error("Could not load leads.");
    leads = await response.json();
    renderLeads();
  } catch (error) {
    showToast(error.message);
  }
}

function renderLeads() {
  $("totalCount").textContent = leads.length;
  $("strongCount").textContent = leads.filter((lead) => lead.fit_status === "Strong fit").length;
  $("reviewCount").textContent = leads.filter((lead) => lead.fit_status === "Needs review").length;
  $("resultCount").textContent = `${leads.length} ${leads.length === 1 ? "business" : "businesses"}`;

  if (!leads.length) {
    $("leadsTable").innerHTML = '<tr><td colspan="5" class="empty-cell">No leads found. Add your first business to get started.</td></tr>';
    $("mobileLeads").innerHTML = '<div class="empty-cell">No leads found yet.</div>';
    return;
  }

  $("leadsTable").innerHTML = leads.map((lead) => `
    <tr>
      <td>${escapeHtml(lead.business_name)}<br><span style="font-size:10px;color:#818a7e;font-weight:400">${escapeHtml(lead.industry || "Industry not set")}</span></td>
      <td>${escapeHtml(lead.location || "—")}</td>
      <td>${lead.website ? `<a class="website-link" href="${escapeHtml(lead.website)}" target="_blank" rel="noopener noreferrer">Visit website ↗</a>` : "—"}</td>
      <td><span class="fit-pill ${statusClass(lead.fit_status)}">${escapeHtml(lead.fit_status)}</span></td>
      <td><div class="row-actions"><button class="small-action" data-edit="${lead.id}">Edit</button><button class="small-action" data-delete="${lead.id}">Delete</button></div></td>
    </tr>`).join("");

  $("mobileLeads").innerHTML = leads.map((lead) => `
    <article class="mobile-lead">
      <div class="mobile-lead-top"><strong>${escapeHtml(lead.business_name)}</strong><span class="fit-pill ${statusClass(lead.fit_status)}">${escapeHtml(lead.fit_status)}</span></div>
      <small>${escapeHtml([lead.industry, lead.location].filter(Boolean).join(" · ") || "No category or location added")}</small>
      ${lead.website ? `<a class="website-link" href="${escapeHtml(lead.website)}" target="_blank" rel="noopener noreferrer">Visit website ↗</a>` : ""}
      <div class="mobile-lead-bottom"><span></span><div class="mobile-lead-actions"><button class="small-action" data-edit="${lead.id}">Edit</button><button class="small-action" data-delete="${lead.id}">Delete</button></div></div>
    </article>`).join("");
}

function openDialog(lead = null) {
  $("leadForm").reset();
  $("formError").textContent = "";
  $("leadId").value = lead ? lead.id : "";
  $("dialogTitle").textContent = lead ? "Edit lead" : "Add a lead";
  $("businessName").value = lead?.business_name || "";
  $("industry").value = lead?.industry || "";
  $("location").value = lead?.location || "";
  $("website").value = lead?.website || "";
  $("contact").value = lead?.contact || "";
  $("fitStatus").value = lead?.fit_status || "Needs review";
  $("notes").value = lead?.notes || "";
  dialog.showModal();
}

async function saveLead(event) {
  event.preventDefault();
  const payload = {
    business_name: $("businessName").value.trim(),
    industry: $("industry").value.trim(),
    location: $("location").value.trim(),
    website: $("website").value.trim(),
    contact: $("contact").value.trim(),
    fit_status: $("fitStatus").value,
    notes: $("notes").value.trim()
  };
  const id = $("leadId").value;
  const button = $("saveLeadButton");
  button.disabled = true;
  button.textContent = "Saving…";

  try {
    const response = await fetch(id ? `/api/leads/${id}` : "/api/leads", {
      method: id ? "PUT" : "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });
    const result = response.status === 204 ? null : await response.json();
    if (!response.ok) throw new Error(result?.detail || "Could not save this lead.");
    dialog.close();
    await loadLeads();
    showToast(id ? "Lead updated." : "Lead saved.");
  } catch (error) {
    $("formError").textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Save lead";
  }
}

async function handleLeadAction(event) {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const lead = leads.find((item) => item.id === Number(editButton.dataset.edit));
    if (lead) openDialog(lead);
  }
  if (deleteButton) {
    const id = Number(deleteButton.dataset.delete);
    const lead = leads.find((item) => item.id === id);
    if (!lead || !confirm(`Delete ${lead.business_name} from your leads?`)) return;
    const response = await fetch(`/api/leads/${id}`, {method: "DELETE"});
    if (!response.ok) return showToast("Could not delete this lead.");
    await loadLeads();
    showToast("Lead deleted.");
  }
}

function renderDiscoverResults(items) {
  const target = $("discoverResults");
  if (!items.length) {
    target.innerHTML = '<p class="empty-cell">No businesses found for that search. Try a broader category or location.</p>';
    return;
  }
  target.innerHTML = items.map((item) => `
    <article class="discover-result">
      <div class="discover-result-main">
        <strong>${escapeHtml(item.name)}</strong>
        <span>${escapeHtml(item.address || "Address not provided")}</span>
        <small>${escapeHtml((item.types || []).slice(0, 3).join(" · ").replaceAll("_", " "))}</small>
      </div>
      <div class="discover-result-links">
        ${item.website ? `<a href="${escapeHtml(item.website)}" target="_blank" rel="noopener noreferrer">Website ↗</a>` : "<span>No website listed</span>"}
        ${item.maps_url ? `<a href="${escapeHtml(item.maps_url)}" target="_blank" rel="noopener noreferrer">Maps ↗</a>` : ""}
      </div>
    </article>`).join("");
}

async function discoverBusinesses(event) {
  event.preventDefault();
  const button = $("discoverButton");
  const message = $("discoverMessage");
  const results = $("discoverResults");
  button.disabled = true;
  button.textContent = "Searching…";
  message.textContent = "Searching public business listings…";
  results.innerHTML = "";
  try {
    const response = await fetch("/api/discover", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        business_type: $("discoverType").value.trim(),
        location: $("discoverLocation").value.trim(),
        max_results: Number($("discoverLimit").value)
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Business search failed.");
    renderDiscoverResults(data.results || []);
    message.textContent = `Found ${data.count} results for “${data.query}”.`;
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "⌕ Find businesses";
  }
}

$("discoverForm").addEventListener("submit", discoverBusinesses);
$("addLeadTop").addEventListener("click", () => openDialog());
$("closeDialog").addEventListener("click", () => dialog.close());
$("cancelDialog").addEventListener("click", () => dialog.close());
$("leadForm").addEventListener("submit", saveLead);
$("leadsTable").addEventListener("click", handleLeadAction);
$("mobileLeads").addEventListener("click", handleLeadAction);
$("searchInput").addEventListener("input", () => {
  clearTimeout(window.searchDelay);
  window.searchDelay = setTimeout(loadLeads, 250);
});
$("statusFilter").addEventListener("change", loadLeads);
$("exportButton").addEventListener("click", () => {
  window.location.href = "/api/leads/export";
});
$("menuButton").addEventListener("click", () => $("sidebar").classList.toggle("open"));
document.addEventListener("click", (event) => {
  if (window.innerWidth <= 680 && !event.target.closest(".sidebar") && !event.target.closest("#menuButton")) {
    $("sidebar").classList.remove("open");
  }
});

loadLeads();
