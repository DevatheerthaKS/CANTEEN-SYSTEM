/**
 * Orders Management Module
 * Handles order placement, cancellation, and status updates using localStorage
 */

// Storage keys
const STORAGE_KEY_ORDERS = 'canteen_orders';

/**
 * Initialize orders storage
 */
function initializeOrders() {
    if (!localStorage.getItem(STORAGE_KEY_ORDERS)) {
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify([]));
    }
}

/**
 * Get all orders
 */
function getAllOrders() {
    initializeOrders();
    const orders = localStorage.getItem(STORAGE_KEY_ORDERS);
    return orders ? JSON.parse(orders) : [];
}

/**
 * Save orders to localStorage
 */
function saveOrders(orders) {
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
}

/**
 * Generate unique order ID
 */
function generateOrderId() {
    const orders = getAllOrders();
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
}

/**
 * Place a new order
 */
function placeOrder(menuItemId) {
    // Check authentication
    if (!isAuthenticated() || getCurrentRole() !== 'user') {
        alert('Please login as a user to place orders');
        window.location.href = 'login.html?role=user';
        return;
    }

    const menuItem = getMenuItemById(menuItemId);
    if (!menuItem) {
        alert('Menu item not found');
        return;
    }

    const user = getCurrentUser();
    const orders = getAllOrders();

    const newOrder = {
        orderId: generateOrderId(),
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        itemId: menuItemId,
        itemName: menuItem.name,
        price: menuItem.price,
        slot: menuItem.slot,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().split(' ')[0],
        status: 'Ordered'
    };

    orders.push(newOrder);
    saveOrders(orders);

    alert(`Order placed successfully! Order ID: ${newOrder.orderId}`);
    
    // Optionally redirect to payment or orders page
    if (confirm('Would you like to proceed to payment?')) {
        // Store order ID for payment
        sessionStorage.setItem('pendingPaymentOrderId', newOrder.orderId);
        window.location.href = 'payment.html';
    }
}

/**
 * Get orders for current user
 */
function getUserOrders() {
    if (!isAuthenticated()) return [];
    
    const user = getCurrentUser();
    const orders = getAllOrders();
    return orders.filter(order => order.userId === user.id);
}

/**
 * Cancel an order
 */
function cancelOrder(orderId) {
    const orders = getAllOrders();
    const order = orders.find(o => o.orderId === orderId);
    
    if (!order) {
        alert('Order not found');
        return;
    }

    // Check if cutoff time has passed
    if (isCutoffTimePassed(order.slot)) {
        alert('Cannot cancel order. Cutoff time has passed for this time slot.');
        return;
    }

    // Check if order can be cancelled (only if status is Ordered or Paid)
    if (order.status === 'Prepared' || order.status === 'Completed') {
        alert('Cannot cancel order. Order is already being prepared or completed.');
        return;
    }

    if (confirm(`Are you sure you want to cancel order ${orderId}?`)) {
        const filteredOrders = orders.filter(o => o.orderId !== orderId);
        saveOrders(filteredOrders);
        alert('Order cancelled successfully!');
        
        // Reload orders display
        if (document.getElementById('ordersContainer')) {
            displayUserOrders();
        }
    }
}

/**
 * Update order status (for manager)
 */
function updateOrderStatus(orderId, newStatus) {
    const orders = getAllOrders();
    const order = orders.find(o => o.orderId === orderId);
    
    if (!order) {
        alert('Order not found');
        return;
    }

    order.status = newStatus;
    saveOrders(orders);
    alert(`Order status updated to ${newStatus}`);
    
    // Reload orders display
    if (document.getElementById('ordersContainer')) {
        displayAllOrders();
    }
}

/**
 * Display user orders
 */
function displayUserOrders() {
    const orders = getUserOrders();
    const container = document.getElementById('ordersContainer');
    
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>You have no orders yet.</p></div>';
        return;
    }

    // Sort orders by date and time (newest first)
    orders.sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.time.localeCompare(a.time);
    });

    let html = '';
    orders.forEach(order => {
        const canCancel = !isCutoffTimePassed(order.slot) && 
                         (order.status === 'Ordered' || order.status === 'Paid');
        
        html += `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-id">Order ID: ${order.orderId}</div>
                    <span class="order-status status-${order.status.toLowerCase()}">${order.status}</span>
                </div>
                <div class="order-details">
                    <p><strong>Item:</strong> ${order.itemName}</p>
                    <p><strong>Time Slot:</strong> ${order.slot}</p>
                    <p><strong>Price:</strong> ₹${order.price.toFixed(2)}</p>
                    <p><strong>Date:</strong> ${order.date}</p>
                    <p><strong>Time:</strong> ${order.time}</p>
                </div>
                <div class="order-actions">
                    ${canCancel ? `<button class="btn-cancel" onclick="cancelOrder('${order.orderId}')">Cancel Order</button>` : ''}
                    ${order.status === 'Ordered' ? `<button class="btn-pay" onclick="proceedToPayment('${order.orderId}')">Pay Now</button>` : ''}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Display all orders (for manager)
 */
function displayAllOrders(filterDate = null, filterSlot = null) {
    const orders = getAllOrders();
    const container = document.getElementById('ordersContainer');
    
    if (!container) return;

    // Apply filters
    let filteredOrders = orders;
    if (filterDate) {
        filteredOrders = filteredOrders.filter(order => order.date === filterDate);
    }
    if (filterSlot) {
        filteredOrders = filteredOrders.filter(order => order.slot === filterSlot);
    }

    if (filteredOrders.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No orders found.</p></div>';
        return;
    }

    // Sort orders by date and time (newest first)
    filteredOrders.sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.time.localeCompare(a.time);
    });

    let html = '';
    filteredOrders.forEach(order => {
        const statusOptions = ['Ordered', 'Paid', 'Prepared', 'Completed'];
        const currentStatusIndex = statusOptions.indexOf(order.status);
        const nextStatusOptions = statusOptions.slice(currentStatusIndex + 1);
        
        html += `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-id">Order ID: ${order.orderId}</div>
                    <span class="order-status status-${order.status.toLowerCase()}">${order.status}</span>
                </div>
                <div class="order-details">
                    <p><strong>Customer:</strong> ${order.userName} (${order.userEmail})</p>
                    <p><strong>Item:</strong> ${order.itemName}</p>
                    <p><strong>Time Slot:</strong> ${order.slot}</p>
                    <p><strong>Price:</strong> ₹${order.price.toFixed(2)}</p>
                    <p><strong>Date:</strong> ${order.date}</p>
                    <p><strong>Time:</strong> ${order.time}</p>
                </div>
                <div class="order-actions">
                    ${nextStatusOptions.map(status => 
                        `<button class="btn-update-status" onclick="updateOrderStatus('${order.orderId}', '${status}')">Mark as ${status}</button>`
                    ).join('')}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Proceed to payment page
 */
function proceedToPayment(orderId) {
    sessionStorage.setItem('pendingPaymentOrderId', orderId);
    window.location.href = 'payment.html';
}

// Initialize orders on load
initializeOrders();
