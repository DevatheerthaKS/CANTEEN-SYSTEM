// =====================================
// ORDERS MODULE (MYSQL VERSION ONLY)
// =====================================

// ===============================
// PLACE ORDER
// ===============================
async function placeOrder(menuItemId) {

    if (!isAuthenticated() || getCurrentRole() !== 'user') {
        alert('Please login as a user to place orders');
        window.location.href = 'login.html?role=user';
        return;
    }

    const user = getCurrentUser();

    try {
        const response = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: user.user_id,   // 🔥 correct field
                menu_id: menuItemId,
                quantity: 1
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Failed to place order');
            return;
        }

        alert("Order placed successfully!");
        window.location.href = "my-orders.html";

    } catch (error) {
        console.error("Order error:", error);
        alert("Server error while placing order");
    }
}


// ===============================
// DISPLAY USER ORDERS
// ===============================
async function displayUserOrders() {

    if (!isAuthenticated()) return;

    const user = getCurrentUser();
    const container = document.getElementById("ordersContainer");

    if (!container) return;

    try {
        const response = await fetch(`http://localhost:5000/api/orders/${user.user_id}`);
        const orders = await response.json();

        if (!response.ok) {
            container.innerHTML = "<p>Failed to load orders</p>";
            return;
        }

        if (orders.length === 0) {
            container.innerHTML = "<p>No orders placed yet.</p>";
            return;
        }

        let html = "";

        orders.forEach(order => {
            html += `
                <div class="order-card">
                    <div class="order-header">
                        <h3>Order ID: ${order.order_id}</h3>
                        <span class="order-status">${order.order_status}</span>
                    </div>
                    <p><strong>Item:</strong> ${order.item_name}</p>
                    <p><strong>Price:</strong> ₹${parseFloat(order.price_at_time).toFixed(2)}</p>
                    <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>
                </div>
            `;
        });

        container.innerHTML = html;

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Error loading orders</p>";
    }
}


// ===============================
// DISPLAY ALL ORDERS (MANAGER)
// ===============================
async function displayAllOrders() {

    if (!isAuthenticated() || getCurrentRole() !== 'manager') return;

    const container = document.getElementById("ordersContainer");
    if (!container) return;

    try {
        const response = await fetch("http://localhost:5000/api/orders");
        const orders = await response.json();

        if (!response.ok) {
            container.innerHTML = "<p>Failed to load orders</p>";
            return;
        }

        if (orders.length === 0) {
            container.innerHTML = "<p>No orders found.</p>";
            return;
        }

        let html = "";

        orders.forEach(order => {
            html += `
                <div class="order-card">
                    <div class="order-header">
                        <h3>Order ID: ${order.order_id}</h3>
                        <span class="order-status">${order.order_status}</span>
                    </div>
                    <p><strong>Customer:</strong> ${order.user_name}</p>
                    <p><strong>Item:</strong> ${order.item_name}</p>
                    <p><strong>Price:</strong> ₹${parseFloat(order.price_at_time).toFixed(2)}</p>
                    <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>
                </div>
            `;
        });

        container.innerHTML = html;

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Error loading orders</p>";
    }
}