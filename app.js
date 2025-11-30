// ------------------ HELPER FUNCTIONS ------------------
function getLocal(key, fallback) {
    return JSON.parse(localStorage.getItem(key) || fallback);
}

function setLocal(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// ------------------ PAGE INITIALIZER ------------------
document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("bookList")) {
        renderBooks(books);
        setupSearch();
    }

    if (document.getElementById("favList")) {
        renderFavorites();
    }

    if (document.getElementById("cartList")) {
        renderCart();
    }

    if (document.getElementById("checkoutTotal")) {
        renderCheckoutTotal();
    }

    if (document.getElementById("orderStatus")) {
        renderOrderStatus();
    }

    if (document.getElementById("signupForm")) {
        setupSignup();
    }

    if (document.getElementById("loginForm")) {
        setupLogin();
    }
});

// ------------------ DISPLAY BOOKS ------------------
function renderBooks(list) {
    const box = document.getElementById("bookList");
    box.innerHTML = "";

    list.forEach(b => {
        box.innerHTML += `
        <div class="card">
            <img src="${b.img}" width="150" height="220">
            <h3>${b.title}</h3>
            <p>${b.author}</p>
            <p class="price">₹${b.price}</p>

            <button onclick="addFav(${b.id})">❤️ Favorite</button>
            <button onclick="addCart(${b.id})">Add to Cart</button>
        </div>`;
    });
}

// ------------------ SEARCH ------------------
function setupSearch() {
    const input = document.getElementById("searchBox");
    if (!input) return;

    input.addEventListener("input", () => {
        const text = input.value.toLowerCase();
        const filtered = books.filter(
            b => b.title.toLowerCase().includes(text) ||
                 b.author.toLowerCase().includes(text)
        );
        renderBooks(filtered);
    });
}

// ------------------ FAVORITES ------------------
function addFav(id) {
    let fav = getLocal("favorites", "[]");
    if (!fav.includes(id)) fav.push(id);
    setLocal("favorites", fav);

    alert("Added to Favorites ❤️");
}

function removeFav(index) {
    let fav = getLocal("favorites", "[]");
    fav.splice(index, 1);
    setLocal("favorites", fav);

    renderFavorites();
}

function renderFavorites() {
    const favDiv = document.getElementById("favList");
    if (!favDiv) return;

    let fav = getLocal("favorites", "[]");
    favDiv.innerHTML = "";

    if (fav.length === 0) {
        favDiv.innerHTML = "<p>No favorite books ❤️</p>";
        return;
    }

    fav.forEach((id, index) => {
        const b = books.find(x => x.id === id);
        if (!b) return;

        favDiv.innerHTML += `
        <div class="card">
            <img src="${b.img}" width="150" height="220">
            <h3>${b.title}</h3>
            <p>${b.author}</p>
            <p class="price">₹${b.price}</p>

            <button onclick="addCart(${b.id})">Add to Cart</button>
            <button onclick="removeFav(${index})" class="remove-btn">Remove ❤️</button>
        </div>`;
    });
}

// ------------------ CART WITH QUANTITY + / – ------------------
function addCart(id) {
    let cart = getLocal("cart", "[]");

    // If book exists, increase qty
    let item = cart.find(x => x.id === id);
    if (item) {
        item.qty++;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    setLocal("cart", cart);

    alert("Added to Cart 🛒");
}

function changeQty(index, change) {
    let cart = getLocal("cart", "[]");
    cart[index].qty += change;

    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }

    setLocal("cart", cart);
    renderCart();
}

function removeFromCart(index) {
    let cart = getLocal("cart", "[]");
    cart.splice(index, 1);

    setLocal("cart", cart);
    renderCart();
}

function renderCart() {
    const cartDiv = document.getElementById("cartList");
    let cart = getLocal("cart", "[]");

    cartDiv.innerHTML = "";

    if (cart.length === 0) {
        cartDiv.innerHTML = "<p>Your cart is empty.</p>";
        document.getElementById("bookTotal").textContent = "";
        document.getElementById("deliveryFee").textContent = "";
        document.getElementById("finalAmount").textContent = "";
        return;
    }

    let bookTotal = 0;

    cart.forEach((item, index) => {
        const b = books.find(x => x.id === item.id);
        if (!b) return;

        let itemTotal = b.price * item.qty;
        bookTotal += itemTotal;

        cartDiv.innerHTML += `
        <div class="card">
            <img src="${b.img}" width="120" height="180">
            <h3>${b.title}</h3>
            <p>${b.author}</p>
            <p class="price">₹${b.price} × ${item.qty} = ₹${itemTotal}</p>

            <button onclick="changeQty(${index}, -1)">➖</button>
            <button onclick="changeQty(${index}, 1)">➕</button>
            <button onclick="removeFromCart(${index})">Remove</button>
        </div>`;
    });

    // Delivery Fee
    let deliveryFee = 40;

    // Coupon system
    let coupon = localStorage.getItem("coupon") || "";
    let discount = coupon === "SAVE10" ? (bookTotal + deliveryFee) * 0.10 : 0;

    let finalAmount = bookTotal + deliveryFee - discount;

    // Update UI
    document.getElementById("bookTotal").textContent = "Books Total: ₹" + bookTotal;
    document.getElementById("deliveryFee").textContent = "Delivery Fee: ₹" + deliveryFee;

    if (discount > 0) {
        document.getElementById("finalAmount").textContent =
            `Final Amount: ₹${finalAmount} (10% OFF Applied)`;
    } else {
        document.getElementById("finalAmount").textContent =
            "Final Amount: ₹" + finalAmount;
    }

    setLocal("finalAmount", finalAmount);
}

// ------------------ APPLY COUPON ------------------
function applyCoupon() {
    const code = document.getElementById("couponInput").value.trim().toUpperCase();

    if (code === "SAVE10") {
        localStorage.setItem("coupon", "SAVE10");
        alert("Coupon Applied: 10% OFF 🎉");
    } else {
        localStorage.removeItem("coupon");
        alert("Invalid Coupon");
    }

    renderCart();
}

// ------------------ CHECKOUT ------------------
function renderCheckoutTotal() {
    const label = document.getElementById("checkoutTotal");
    if (!label) return;

    let final = localStorage.getItem("finalAmount") || 0;
    label.textContent = "Final amount to pay: ₹" + final;
}

function placeOrder() {
    const name = document.getElementById("custName").value.trim();
    const addr = document.getElementById("custAddress").value.trim();
    const email = document.getElementById("custEmail").value.trim();

    if (!name || !addr || !email) {
        alert("Please fill all details.");
        return;
    }

    let cart = getLocal("cart", "[]");
    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    let total = localStorage.getItem("finalAmount") || 0;

    // Create Order
    let orders = getLocal("orders", "[]");
    const orderId = "ORD" + Date.now();

    const newOrder = {
        id: orderId,
        user: email,
        name,
        address: addr,
        items: cart,
        total,
        status: "Pending"
    };

    orders.push(newOrder);
    setLocal("orders", orders);

    // Store last order
    localStorage.setItem("lastOrderId", orderId);
    localStorage.removeItem("cart");

    alert("Order placed! Your Order ID: " + orderId);
    window.location.href = "delivery.html";
}

// ------------------ DELIVERY PAGE STATUS ------------------
function renderOrderStatus() {
    const box = document.getElementById("orderStatus");
    if (!box) return;

    const lastId = localStorage.getItem("lastOrderId");
    const orders = getLocal("orders", "[]");

    const order = orders.find(o => o.id === lastId);
    if (!order) {
        box.innerHTML = "<p>No recent order found.</p>";
        return;
    }

    box.innerHTML = `
        <p><b>Order ID:</b> ${order.id}</p>
        <p><b>Name:</b> ${order.name}</p>
        <p><b>Email:</b> ${order.user}</p>
        <p><b>Total Amount:</b> ₹${order.total}</p>
        <p><b>Status:</b> ${order.status}</p>
    `;
}

// ------------------ SIGNUP ------------------
function setupSignup() {
    const form = document.getElementById("signupForm");

    form.addEventListener("submit", e => {
        e.preventDefault();

        const email = document.getElementById("suEmail").value;
        const p1 = document.getElementById("suPass").value;
        const p2 = document.getElementById("suPass2").value;

        if (p1 !== p2) {
            alert("Passwords do not match");
            return;
        }

        let pending = getLocal("pendingUsers", "[]");
        pending.push({ email, password: p1 });

        setLocal("pendingUsers", pending);

        alert("Signup successful! Please wait for admin approval.");
        window.location.href = "login.html";
    });
}

// ------------------ LOGIN ------------------
function setupLogin() {
    const form = document.getElementById("loginForm");

    form.addEventListener("submit", e => {
        e.preventDefault();

        const email = document.getElementById("email").value;
        const pass = document.getElementById("password").value;

        let approved = getLocal("approvedUsers", "[]");
        const user = approved.find(u => u.email === email && u.password === pass);

        if (!user) {
            alert("Not approved or wrong credentials.");
            return;
        }

        localStorage.setItem("currentUser", email);

        alert("Login successful!");
        window.location.href = "index.html";
    });
}
