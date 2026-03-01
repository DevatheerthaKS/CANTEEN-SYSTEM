// ===============================
// FETCH MENU FROM BACKEND
// ===============================
async function getMenuItems() {
    const response = await fetch("http://localhost:5000/menu");
    return await response.json();
}

// ===============================
// DISPLAY MENU (For Users)
// ===============================
async function displayMenu() {
    const menu = await getMenuItems();
    const container = document.getElementById("menuContainer");

    if (!container) return;

    let html = "";

    menu.forEach(item => {
        html += `
            <div class="menu-card">
                <h3>${item.item_name}</h3>
                <p><strong>Category:</strong> ${item.category}</p>
                <p class="price">₹${parseFloat(item.price).toFixed(2)}</p>

                <button class="btn-order"
                    onclick="placeOrder(${item.menu_id})">
                    🛒 Place Order
                </button>
            </div>
        `;
    });

    container.innerHTML = html;
}

// ===============================
// DISPLAY MENU FOR MANAGER
// ===============================
async function displayMenuForManagement() {
    const menu = await getMenuItems();
    const container = document.getElementById("menuListContainer");

    if (!container) return;

    let html = "";

    menu.forEach(item => {
        html += `
            <div class="menu-card">
                <h3>${item.item_name}</h3>
                <p>Category: ${item.category}</p>
                <p>Price: ₹${parseFloat(item.price).toFixed(2)}</p>
            </div>
        `;
    });

    container.innerHTML = html;
}

// ===============================
// ADD MENU ITEM (MANAGER)
// ===============================
async function addMenuItem(item) {
    const user = JSON.parse(localStorage.getItem("canteen_current_user"));

    if (!user || user.role !== "manager") {
        alert("Only manager can add items");
        return;
    }

    const response = await fetch("http://localhost:5000/menu", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            ...item,
            role: user.role
        })
    });

    const data = await response.json();

    alert(data.message);

    displayMenuForManagement();
}

// ===============================
// PLACE ORDER
// ===============================
async function placeOrder(menuItemId) {

    const user = JSON.parse(localStorage.getItem("canteen_current_user"));

    if (!user) {
        alert("Please login first");
        return;
    }

    const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: user.user_id,   // 🔥 FIXED
            menu_id: menuItemId,
            quantity: 1
        })
    });

    const data = await response.json();

    if (response.ok) {
        alert("Order placed successfully!");
        window.location.href = "my-orders.html";
    } else {
        alert(data.error || "Order failed");
    }
}