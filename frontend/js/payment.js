async function loadPaymentPage() {

    const container = document.getElementById('paymentContainer');
    if (!container) return;

    const orderId = sessionStorage.getItem('pendingPaymentOrderId');

    if (!orderId) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No pending payment found.</p>
                <a href="my-orders.html" class="btn-primary">Back to Orders</a>
            </div>
        `;
        return;
    }

    try {
        const response = await fetch(`http://localhost:5000/api/orders/order/${orderId}`);
        const order = await response.json();

        if (!response.ok || !order) {
            container.innerHTML = "<p>Order not found</p>";
            return;
        }

        const subtotal = parseFloat(order.price_at_time);
        const tax = subtotal * 0.05;
        const total = subtotal + tax;

        container.innerHTML = `
            <div class="payment-summary">
                <h2>Order Summary</h2>
                <p><strong>Order ID:</strong> ${order.order_id}</p>
                <p><strong>Item:</strong> ${order.item_name}</p>
                <p><strong>Subtotal:</strong> ₹${subtotal.toFixed(2)}</p>
                <p><strong>Tax (5%):</strong> ₹${tax.toFixed(2)}</p>
                <p><strong>Total:</strong> ₹${total.toFixed(2)}</p>
            </div>

            <div class="payment-form">
                <h2>Select Payment Method</h2>
                <form id="paymentForm">

                    <label>
                        <input type="radio" name="paymentMethod" value="cash" checked>
                        Pay Offline (Cash)
                    </label><br><br>

                    <label>
                        <input type="radio" name="paymentMethod" value="upi">
                        Pay via UPI
                    </label><br><br>

                    <div id="upiField" style="display:none;">
                        <input type="text" id="upiId" placeholder="example@upi">
                        <br><br>
                    </div>

                    <button type="submit" class="btn-primary">
                        Proceed to Pay ₹${total.toFixed(2)}
                    </button>
                </form>
            </div>
        `;

        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener("change", function () {
                const upiField = document.getElementById("upiField");
                upiField.style.display = this.value === "upi" ? "block" : "none";
            });
        });

        document.getElementById("paymentForm")
            .addEventListener("submit", function (e) {
                e.preventDefault();
                processPayment(orderId, total);
            });

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Error loading payment page</p>";
    }
}


async function processPayment(orderId, totalAmount) {

    const method = document.querySelector('input[name="paymentMethod"]:checked').value;
    const upiId = document.getElementById("upiId")?.value || null;

    if (method === "upi" && !upiId) {
        alert("Please enter UPI ID");
        return;
    }

    let paymentStatus = method === "cash" ? "pending" : "success";

    try {
        const response = await fetch("http://localhost:5000/payments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                order_id: orderId,
                payment_method: method,
                payment_status: paymentStatus,
                amount: totalAmount
            })
        });

        const data = await response.json();

        if (!response.ok) {
    const errorData = await response.json();
    alert(errorData.message || "Payment failed");
    return;
}

        sessionStorage.removeItem("pendingPaymentOrderId");

        document.getElementById("paymentContainer").innerHTML = `
            <div class="payment-success">
                <h2>
${paymentStatus === "pending"
    ? "🕒 Payment Pending"
    : "✓ Payment Successful"}
</h2>

<p>
${paymentStatus === "pending"
    ? "Please pay at the time of food delivery directly in the canteen."
    : "Your payment has been successfully completed."}
</p>
                <a href="my-orders.html" class="btn-primary">Back to Orders</a>
            </div>
        `;

    } catch (error) {
        console.error(error);
        alert("Server error");
    }
}