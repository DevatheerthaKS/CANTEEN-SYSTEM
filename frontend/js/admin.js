document.addEventListener("DOMContentLoaded", loadAllOrders);

async function loadAllOrders() {

    const res = await fetch("http://localhost:5000/api/orders");
    const orders = await res.json();

    const container = document.getElementById("ordersContainer");
    container.innerHTML = "";

    orders.forEach(order => {

        container.innerHTML += `
            <div class="order-card">
                <h3>Order #${order.order_id}</h3>
                <p>Status: ${order.order_status}</p>

                <button onclick="updateStatus(${order.order_id}, 'prepared')">
                    👨‍🍳 Prepared
                </button>

                <button onclick="updateStatus(${order.order_id}, 'completed')">
                    ✅ Completed
                </button>

                <button onclick="updateStatus(${order.order_id}, 'cancelled')">
                    ❌ Cancel
                </button>

                <hr>
            </div>
        `;
    });
}

async function updateStatus(orderId, status) {

    try {

        const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!response.ok) {
            alert("Update failed: " + data.message);
            return;
        }

        alert("Status Updated Successfully!");
        loadAllOrders();

    } catch (error) {
        console.error("Update error:", error);
        alert("Server error while updating status");
    }
}