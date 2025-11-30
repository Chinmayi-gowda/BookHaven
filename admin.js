// ------------------ ADMIN LOGIN ------------------
function adminLogin() {
    const email = document.getElementById("adminEmail").value;
    const pass = document.getElementById("adminPass").value;

    if (email === "admin@gmail.com" && pass === "12345") {
        window.location.href = "admin-dashboard.html";
    } else {
        alert("Wrong admin credentials.");
    }
}

// ------------------ LOAD DASHBOARD ------------------
document.addEventListener("DOMContentLoaded", () => {
    loadPendingUsers();
    loadOrders();
});

// ------------------ HELPERS ------------------
function getLocal(key, fb) {
    return JSON.parse(localStorage.getItem(key) || fb);
}
function setLocal(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
}

// ------------------ USERS ------------------
function loadPendingUsers() {
    const box = document.getElementById("pendingUsers");
    if (!box) return;

    let users = getLocal("pendingUsers", "[]");
    box.innerHTML = "";

    if (users.length === 0) {
        box.innerHTML = "<p>No pending users.</p>";
        return;
    }

    users.forEach((u, i) => {
        box.innerHTML += `
        <div class="admin-card">
            <p><b>Email:</b> ${u.email}</p>
            <button onclick="approveUser(${i})">Approve</button>
            <button onclick="rejectUser(${i})">Reject</button>
        </div>`;
    });
}

function approveUser(i) {
    let pending = getLocal("pendingUsers", "[]");
    let approved = getLocal("approvedUsers", "[]");

    approved.push(pending[i]);
    pending.splice(i, 1);

    setLocal("pendingUsers", pending);
    setLocal("approvedUsers", approved);

    loadPendingUsers();
}

function rejectUser(i) {
    let pending = getLocal("pendingUsers", "[]");
    pending.splice(i, 1);

    setLocal("pendingUsers", pending);
    loadPendingUsers();
}

// ------------------ ORDERS ------------------
function loadOrders() {
    const box = document.getElementById("orderList");
    if (!box) return;

    let orders = getLocal("orders", "[]");
    box.innerHTML = "";

    if (orders.length === 0) {
        box.innerHTML = "<p>No orders placed.</p>";
        return;
    }

    orders.forEach((o, i) => {
        box.innerHTML += `
        <div class="admin-card">
            <p><b>Order ID:</b> ${o.id}</p>
            <p><b>Name:</b> ${o.name}</p>
            <p><b>Email:</b> ${o.user}</p>
            <p><b>Total:</b> ₹${o.total}</p>
            <p><b>Status:</b> ${o.status}</p>

            <button onclick="setStatus(${i}, 'Accepted')">Accept</button>
            <button onclick="setStatus(${i}, 'Processing')">Processing</button>
            <button onclick="setStatus(${i}, 'Completed')">Completed</button>
        </div>`;
    });
}

function setStatus(i, status) {
    let orders = getLocal("orders", "[]");
    orders[i].status = status;

    setLocal("orders", orders);
    loadOrders();
}
