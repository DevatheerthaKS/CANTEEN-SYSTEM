/**
 * Menu Management Module
 * Handles menu CRUD operations and display using localStorage
 */

// Storage keys
const STORAGE_KEY_MENU = 'canteen_menu';
const STORAGE_KEY_CUTOFF_TIMES = 'canteen_cutoff_times';

// Time slots
const TIME_SLOTS = ['Breakfast', 'Lunch', 'Tea', 'Dinner'];

/**
 * Initialize default menu if storage is empty
 */
function initializeMenu() {
    if (!localStorage.getItem(STORAGE_KEY_MENU)) {
        const defaultMenu = [
            { id: '1', name: 'Idli Sambar', price: 30, slot: 'Breakfast' },
            { id: '2', name: 'Dosa', price: 40, slot: 'Breakfast' },
            { id: '3', name: 'Poha', price: 25, slot: 'Breakfast' },
            { id: '4', name: 'Biryani', price: 120, slot: 'Lunch' },
            { id: '5', name: 'Thali', price: 80, slot: 'Lunch' },
            { id: '6', name: 'Fried Rice', price: 70, slot: 'Lunch' },
            { id: '7', name: 'Samosa', price: 15, slot: 'Tea' },
            { id: '8', name: 'Tea', price: 10, slot: 'Tea' },
            { id: '9', name: 'Coffee', price: 15, slot: 'Tea' },
            { id: '10', name: 'Roti Curry', price: 60, slot: 'Dinner' },
            { id: '11', name: 'Dal Rice', price: 50, slot: 'Dinner' },
            { id: '12', name: 'Noodles', price: 65, slot: 'Dinner' }
        ];
        localStorage.setItem(STORAGE_KEY_MENU, JSON.stringify(defaultMenu));
    }
}

/**
 * Get all menu items
 */
function getMenuItems() {
    initializeMenu();
    const menu = localStorage.getItem(STORAGE_KEY_MENU);
    return menu ? JSON.parse(menu) : [];
}

/**
 * Save menu items to localStorage
 */
function saveMenuItems(menuItems) {
    localStorage.setItem(STORAGE_KEY_MENU, JSON.stringify(menuItems));
}

/**
 * Generate unique ID for new menu items
 */
function generateMenuId() {
    const menu = getMenuItems();
    return menu.length > 0 ? String(Math.max(...menu.map(m => parseInt(m.id))) + 1) : '1';
}

/**
 * Add a new menu item
 */
function addMenuItem(item) {
    const menu = getMenuItems();
    const newItem = {
        id: generateMenuId(),
        name: item.name,
        price: parseFloat(item.price),
        slot: item.slot
    };
    menu.push(newItem);
    saveMenuItems(menu);
    return newItem;
}

/**
 * Update a menu item
 */
function updateMenuItem(id, item) {
    const menu = getMenuItems();
    const index = menu.findIndex(m => m.id === id);
    if (index !== -1) {
        menu[index] = {
            id: id,
            name: item.name,
            price: parseFloat(item.price),
            slot: item.slot
        };
        saveMenuItems(menu);
        return true;
    }
    return false;
}

/**
 * Delete a menu item
 */
function deleteMenuItem(id) {
    const menu = getMenuItems();
    const filteredMenu = menu.filter(m => m.id !== id);
    saveMenuItems(filteredMenu);
    return true;
}

/**
 * Get menu item by ID
 */
function getMenuItemById(id) {
    const menu = getMenuItems();
    return menu.find(m => m.id === id);
}

/**
 * Display menu grouped by time slots (for user view)
 */
function displayMenu() {
    const menu = getMenuItems();
    const container = document.getElementById('menuContainer');
    
    if (!container) return;

    if (menu.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No menu items available</p></div>';
        return;
    }

    // Group menu by time slots
    const groupedMenu = {};
    TIME_SLOTS.forEach(slot => {
        groupedMenu[slot] = menu.filter(item => item.slot === slot);
    });

    let html = '';
    TIME_SLOTS.forEach(slot => {
        if (groupedMenu[slot].length > 0) {
            html += `
                <div class="menu-slot">
                    <h2>${slot}</h2>
                    <div class="menu-items">
            `;
            
            groupedMenu[slot].forEach(item => {
                html += `
                    <div class="menu-item">
                        <h3>${item.name}</h3>
                        <div class="price">₹${item.price.toFixed(2)}</div>
                        <span class="slot-badge">${item.slot}</span>
                        <button class="btn-order" onclick="placeOrder('${item.id}')">Place Order</button>
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        }
    });

    container.innerHTML = html;
}

/**
 * Display menu for management (for manager view)
 */
function displayMenuForManagement() {
    const menu = getMenuItems();
    const container = document.getElementById('menuListContainer');
    
    if (!container) return;

    if (menu.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No menu items. Add some items to get started.</p></div>';
        return;
    }

    let html = '';
    menu.forEach(item => {
        html += `
            <div class="menu-item-card">
                <h3>${item.name}</h3>
                <div class="price">₹${item.price.toFixed(2)}</div>
                <span class="slot-badge">${item.slot}</span>
                <div class="menu-item-actions">
                    <button class="btn-edit" onclick="editMenuItem('${item.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteMenuItemConfirm('${item.id}')">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Edit menu item (opens edit form)
 */
function editMenuItem(id) {
    const item = getMenuItemById(id);
    if (!item) return;

    const newName = prompt('Enter new item name:', item.name);
    if (newName === null) return;

    const newPrice = prompt('Enter new price:', item.price);
    if (newPrice === null) return;

    const newSlot = prompt('Enter time slot (Breakfast/Lunch/Tea/Dinner):', item.slot);
    if (newSlot === null) return;

    if (!TIME_SLOTS.includes(newSlot)) {
        alert('Invalid time slot. Please use: Breakfast, Lunch, Tea, or Dinner');
        return;
    }

    updateMenuItem(id, {
        name: newName,
        price: parseFloat(newPrice),
        slot: newSlot
    });

    displayMenuForManagement();
    alert('Menu item updated successfully!');
}

/**
 * Confirm and delete menu item
 */
function deleteMenuItemConfirm(id) {
    const item = getMenuItemById(id);
    if (!item) return;

    if (confirm(`Are you sure you want to delete "${item.name}"?`)) {
        deleteMenuItem(id);
        displayMenuForManagement();
        alert('Menu item deleted successfully!');
    }
}

/**
 * Save cutoff times
 */
function saveCutoffTimes(cutoffs) {
    localStorage.setItem(STORAGE_KEY_CUTOFF_TIMES, JSON.stringify(cutoffs));
}

/**
 * Get cutoff times
 */
function getCutoffTimes() {
    const cutoffs = localStorage.getItem(STORAGE_KEY_CUTOFF_TIMES);
    return cutoffs ? JSON.parse(cutoffs) : {};
}

/**
 * Get cutoff time for a specific slot
 */
function getCutoffTimeForSlot(slot) {
    const cutoffs = getCutoffTimes();
    return cutoffs[slot] || null;
}

/**
 * Check if cutoff time has passed for a slot
 */
function isCutoffTimePassed(slot) {
    const cutoffTime = getCutoffTimeForSlot(slot);
    if (!cutoffTime) return false; // No cutoff set, allow cancellation

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const cutoffDateTime = new Date(`${today}T${cutoffTime}`);
    
    return now > cutoffDateTime;
}

/**
 * Load cutoff times into form (for manager)
 */
function loadCutoffTimes() {
    const cutoffs = getCutoffTimes();
    if (cutoffs.Breakfast) document.getElementById('breakfastCutoff').value = cutoffs.Breakfast;
    if (cutoffs.Lunch) document.getElementById('lunchCutoff').value = cutoffs.Lunch;
    if (cutoffs.Tea) document.getElementById('teaCutoff').value = cutoffs.Tea;
    if (cutoffs.Dinner) document.getElementById('dinnerCutoff').value = cutoffs.Dinner;
}

// Initialize menu on load
initializeMenu();
