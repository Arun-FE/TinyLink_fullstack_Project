// public/app.js

const API_BASE = "/api/links";

document.addEventListener("DOMContentLoaded", () => {
  initForm();
  loadLinks();
  document.getElementById("search").addEventListener("input", filterTable);
});

function initForm() {
  const form = document.getElementById("create-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const url = document.getElementById("url").value.trim();
    const code = document.getElementById("code").value.trim();
    const createBtn = document.getElementById("create-btn");

    if (!url) return showError("Please enter a valid URL");
    createBtn.disabled = true;

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, code }),
      });

      if (!res.ok) {
        const err = await res.json();
        showError(err.error || "Failed to create");
        createBtn.disabled = false;
        return;
      }

      document.getElementById("url").value = "";
      document.getElementById("code").value = "";
      showError("");
      await loadLinks();
    } catch {
      showError("Server error while creating link");
    }

    createBtn.disabled = false;
  });
}

function showError(msg) {
  const err = document.getElementById("form-error");
  err.textContent = msg;
  err.style.display = msg ? "block" : "none";
}

async function loadLinks() {
  const tbody = document.getElementById("links");
  const emptyMsg = document.getElementById("empty");

  tbody.innerHTML = `<tr><td colspan="5">Loading...</td></tr>`;
  emptyMsg.style.display = "none";

  try {
    const res = await fetch(API_BASE);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      tbody.innerHTML = "";
      emptyMsg.style.display = "block";
      return;
    }

    tbody.innerHTML = "";
    emptyMsg.style.display = "none";

    data.forEach((link) => {
      tbody.innerHTML += `
        <tr class="border-b">
          <td class="p-3 font-medium">${link.code}</td>
          <td class="p-3">
            <a href="${
              link.url
            }" target="_blank" class="text-blue-600 hover:underline">
              ${truncate(link.url, 45)}
            </a>
          </td>
          <td class="p-3">${link.clicks}</td>
          <td class="p-3">
            ${
              link.last_clicked
                ? new Date(link.last_clicked).toLocaleString()
                : "-"
            }
          </td>
          <td class="p-3">
            <div class="flex gap-2">
              <button 
                class="btn-stats px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition text-sm" 
                data-code="${link.code}">
                Stats
              </button>
              <button 
                class="btn-delete px-3 py-1 rounded-lg bg-red-600 text-white hover:bg-red-700 transition text-sm"
                data-code="${link.code}">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    });

    document
      .querySelectorAll(".btn-stats")
      .forEach((btn) =>
        btn.addEventListener("click", () => viewStats(btn.dataset.code))
      );

    document
      .querySelectorAll(".btn-delete")
      .forEach((btn) =>
        btn.addEventListener("click", () => deleteLink(btn.dataset.code))
      );
  } catch {
    tbody.innerHTML = `<tr><td colspan="5" class="text-red-500">Failed to load</td></tr>`;
  }
}

function truncate(str, len) {
  try {
    const urlObj = new URL(str);
    const clean = urlObj.hostname + urlObj.pathname;
    return clean.length > len ? clean.slice(0, len) + "..." : clean;
  } catch {
    return str.length > len ? str.slice(0, len) + "..." : str;
  }
}

async function deleteLink(code) {
  if (!confirm("Delete this link?")) return;

  try {
    const res = await fetch(`${API_BASE}/${code}`, { method: "DELETE" });
    if (res.status !== 204) return alert("Failed to delete");

    loadLinks();
  } catch {
    alert("Server error while deleting");
  }
}

function viewStats(code) {
  window.location.href = `/code/${code}`;
}

function filterTable() {
  const value = document.getElementById("search").value.toLowerCase();
  const rows = document.querySelectorAll("#links tr");

  rows.forEach((row) => {
    row.style.display = row.innerText.toLowerCase().includes(value)
      ? ""
      : "none";
  });
}
