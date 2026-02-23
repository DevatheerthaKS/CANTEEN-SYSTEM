/**
 * Payment Module
 * Handles payment simulation and order status updates
 */

/**
 * Load payment page with order summary
 */
function loadPaymentPage() {
    const container = document.getElementById('paymentContainer');
    if (!container) return;

    // Get order ID from session storage
    const orderId = sessionStorage.getItem('pendingPaymentOrderId');
    
    if (!orderId) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No pending payment found.</p>
                <a href="menu.html" class="btn-primary" style="display: inline-block; margin-top: 20px; text-decoration: none;">Go to Menu</a>
            </div>
        `;
        return;
    }

    // Get order details
    const orders = getAllOrders();
    const order = orders.find(o => o.orderId === orderId);

    if (!order) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Order not found.</p>
                <a href="menu.html" class="btn-primary" style="display: inline-block; margin-top: 20px; text-decoration: none;">Go to Menu</a>
            </div>
        `;
        return;
    }

    // Check if already paid
    if (order.status === 'Paid' || order.status === 'Prepared' || order.status === 'Completed') {
        container.innerHTML = `
            <div class="payment-success">
                <h2>✓ Payment Already Completed</h2>
                <p>This order has already been paid.</p>
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Status:</strong> ${order.status}</p>
                <a href="my-orders.html" class="btn-primary" style="display: inline-block; margin-top: 20px; text-decoration: none;">View My Orders</a>
            </div>
        `;
        return;
    }

    // Calculate total (can include tax, delivery charges, etc.)
    const subtotal = order.price;
    const tax = subtotal * 0.05; // 5% tax
    const total = subtotal + tax;

    container.innerHTML = `
        <div class="payment-summary">
            <h2>Order Summary</h2>
            <div class="summary-item">
                <span>Order ID:</span>
                <span>${order.orderId}</span>
            </div>
            <div class="summary-item">
                <span>Item:</span>
                <span>${order.itemName}</span>
            </div>
            <div class="summary-item">
                <span>Time Slot:</span>
                <span>${order.slot}</span>
            </div>
            <div class="summary-item">
                <span>Subtotal:</span>
                <span>₹${subtotal.toFixed(2)}</span>
            </div>
            <div class="summary-item">
                <span>Tax (5%):</span>
                <span>₹${tax.toFixed(2)}</span>
            </div>
            <div class="summary-item">
                <span>Total:</span>
                <span>₹${total.toFixed(2)}</span>
            </div>
        </div>

        <div class="payment-form">
            <h2>Payment Details</h2>
            <form id="paymentForm">
                <div class="form-group">
                    <label for="cardNumber">Card Number</label>
                    <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="expiryDate">Expiry Date</label>
                        <input type="text" id="expiryDate" placeholder="MM/YY" maxlength="5" required>
                    </div>
                    <div class="form-group">
                        <label for="cvv">CVV</label>
                        <input type="text" id="cvv" placeholder="123" maxlength="3" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="cardName">Cardholder Name</label>
                    <input type="text" id="cardName" placeholder="John Doe" required>
                </div>
                <button type="submit" class="btn-primary" style="width: 100%; margin-top: 20px;">Pay ₹${total.toFixed(2)}</button>
            </form>
        </div>
    `;

    // Format card number input
    const cardNumberInput = document.getElementById('cardNumber');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
    }

    // Format expiry date input
    const expiryInput = document.getElementById('expiryDate');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }

    // Format CVV input (numbers only)
    const cvvInput = document.getElementById('cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }

    // Handle payment form submission
    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            processPayment(orderId);
        });
    }
}

/**
 * Process payment (simulation)
 */
function processPayment(orderId) {
    // Simulate payment processing delay
    const button = document.querySelector('#paymentForm button[type="submit"]');
    if (button) {
        button.disabled = true;
        button.textContent = 'Processing...';
    }

    setTimeout(() => {
        // Update order status to Paid
        const orders = getAllOrders();
        const orderIndex = orders.findIndex(o => o.orderId === orderId);
        
        if (orderIndex !== -1) {
            orders[orderIndex].status = 'Paid';
            saveOrders(orders);
        }

        // Clear session storage
        sessionStorage.removeItem('pendingPaymentOrderId');

        // Show success message
        const container = document.getElementById('paymentContainer');
        if (container) {
            container.innerHTML = `
                <div class="payment-success">
                    <h2>✓ Payment Successful!</h2>
                    <p>Your payment has been processed successfully.</p>
                    <p><strong>Order ID:</strong> ${orderId}</p>
                    <p>Your order status has been updated to "Paid".</p>
                    <div style="margin-top: 30px;">
                        <a href="my-orders.html" class="btn-primary" style="display: inline-block; margin-right: 10px; text-decoration: none;">View My Orders</a>
                        <a href="menu.html" class="btn-secondary" style="display: inline-block; text-decoration: none;">Order More</a>
                    </div>
                </div>
            `;
        }
    }, 2000); // 2 second delay to simulate payment processing
}
