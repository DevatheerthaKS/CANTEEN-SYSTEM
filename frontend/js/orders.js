
document.addEventListener("DOMContentLoaded", () => {

    // User page auto refresh
    if (document.getElementById("ordersContainer") && getCurrentRole() === "user") {
        displayUserOrders();
        setInterval(displayUserOrders, 5000); // refresh every 5 seconds
    }

    // Manager page auto refresh
    if (document.getElementById("ordersContainer") && getCurrentRole() === "manager") {
        displayAllOrders();
        setInterval(displayAllOrders, 5000); // refresh every 5 seconds
    }
});

//place order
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
                user_id: user.user_id,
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

// display user orders 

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

            // show status
            let statusClass = "";
            if (order.order_status === "ordered") statusClass = "status-ordered";
            else if (order.order_status === "prepared") statusClass = "status-prepared";
            else if (order.order_status === "completed") statusClass = "status-completed";
            else if (order.order_status === "cancelled") statusClass = "status-cancelled";

            // PAYMENT SECTION
            let paymentSection = "";

            if (order.order_status === "cancelled") {

                paymentSection = `
                    <div class="cancel-note">
                        ❌ Order Cancelled
                    </div>
                `;

            } else {

                if (order.payment_status === "success") {

                    paymentSection = `
                        <div class="paid-status">
                            ✓ Paid (${order.payment_method || "Online"})
                        </div>
                    `;

                } else {

                    paymentSection = `
                        <button class="btn-primary"
                            onclick="goToPayment(${order.order_id})"
                            style="margin-top:10px;">
                            Proceed to Payment
                        </button>
                    `;
                }
            }

            // cancel button(only if ordered)
            let cancelButton = "";

            if (order.order_status === "ordered") {

                cancelButton = `
    <button class="btn-cancel"
        onclick="cancelOrder(${order.order_id})">
        <span class="cancel-icon">✖</span>
        Cancel Order
    </button>
`;
            }

            html += `
                <div class="order-card">
                    <div class="order-header">
                        <h3 class="order-id">Order ID: ${order.order_id}</h3>

                        <span class="order-status ${statusClass}">
                            ${order.order_status}
                        </span>
                    </div>

                    <p><strong>Item:</strong> ${order.item_name}</p>
                    <p><strong>Price:</strong> ₹${parseFloat(order.total_amount).toFixed(2)}</p>
                    <p><strong>Date:</strong> ${new Date(order.order_date).toLocaleString()}</p>

                    ${paymentSection}
                    ${cancelButton}
                </div>
            `;
        });

        container.innerHTML = html;

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Error loading orders</p>";
    }
}
function goToPayment(orderId) {
    sessionStorage.setItem("pendingPaymentOrderId", orderId);
    window.location.href = "payment.html";
}

async function cancelOrder(orderId) {

    const confirmCancel = confirm("Are you sure you want to cancel this order?");
    if (!confirmCancel) return;

    try {

        const response = await fetch(
            `http://localhost:5000/api/orders/${orderId}/cancel`,
            { method: "PUT" }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        alert("Order cancelled successfully");
        displayUserOrders(); // refresh page

    } catch (error) {
        console.error(error);
        alert("Server error while cancelling order");
    }
}