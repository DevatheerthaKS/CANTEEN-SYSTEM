require("dotenv").config();
const express = require('express'); //create backend server and api
const mysql = require('mysql2');    //connects node.js with mysql
const cors = require('cors');   //allow frontend to connect with backend

const app = express();  //create server application

app.use(cors());    //allow requests from frontend
app.use(express.json());    //convert json request into js obj.

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'canteen'
});

db.connect(err => {
    if (err) {
        console.log("Database connection failed:", err);
    } else {
        console.log("Connected to MySQL");
    }
});

app.get("/", (req, res) => {    //test route
    res.send("Backend is running ");
});

app.post("/signup", (req, res) => { //signup api
    console.log("BODY:", req.body);

    const { name, email, password, role } = req.body;

    const sql = "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, password, role], (err, result) => {
        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json({ message: "Signup failed" });
        }

        res.json({ message: "User registered successfully" });
    });
});

app.post("/login", (req, res) => {
    const { email, password, role } = req.body;

    const sql = "SELECT * FROM users WHERE email = ? AND role = ?";

    db.query(sql, [email, role], (err, results) => {
        if (err) {
            return res.status(500).json({ message: "Login failed" });
        }

        if (results.length === 0) {
            return res.status(400).json({ message: "Invalid email or role" });
        }

        const user = results[0];

        if (user.password !== password) {
            return res.status(400).json({ message: "Invalid password" });
        }

        res.json({ message: "Login successful", user });
    });
});

app.get("/menu", (req, res) => {    //fetch all available menu
    const sql = "SELECT * FROM menu WHERE is_available = 1";

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Menu fetch error:", err);
            return res.status(500).json({ message: "Failed to fetch menu" });
        }

        res.json(results);
    });
});

app.post("/menu", (req, res) => {   //add menu item(manager)
    console.log("BODY RECEIVED:", req.body);

    const { role } = req.body;

    if (role !== "manager") {
        return res.status(403).json({ message: "Access denied" });
    }

    const { item_name, price, category } = req.body;

    console.log("INSERTING:", item_name, price, category);

    const sql = "INSERT INTO menu (item_name, price, category, is_available) VALUES (?, ?, ?, 1)";
    
    db.query(sql, [item_name, price, category], (err, result) => {
        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json({ message: "Failed to add menu item" });
        }

        console.log("INSERT SUCCESS");
        res.json({ message: "Menu item added successfully" });
    });
});

app.put("/menu/:id", (req, res) => {    //update menu(manager) 
    const { role } = req.body;

    if (role !== "manager") {
        return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;
    const { item_name, price, category } = req.body;

    const sql = "UPDATE menu SET item_name=?, price=?, category=? WHERE menu_id=?";
    
    db.query(sql, [item_name, price, category, id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Update failed" });
        }

        res.json({ message: "Menu updated successfully" });
    });
});
app.delete("/menu/:id", (req, res) => {     //only admin can delete a menu item
    const role = req.query.role;

    if (role !== "manager") {
        return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;

    const sql = "DELETE FROM menu WHERE menu_id=?";
    
    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Delete failed" });
        }

        res.json({ message: "Menu deleted successfully" });
    });
});


app.post('/api/orders', (req, res) => { //place order api

    const { user_id, menu_id, quantity } = req.body;

    const priceQuery = "SELECT price FROM menu WHERE menu_id = ?";

    db.query(priceQuery, [menu_id], (priceErr, priceResult) => {

        if (priceErr || priceResult.length === 0) {
            console.error(priceErr);
            return res.status(500).json({ error: "Menu item not found" });
        }

        const price = priceResult[0].price;

        // Calculate total
        const total = price * quantity;

        //  Insert into orders WITH total_amount
        const orderQuery = `
            INSERT INTO orders (user_id, order_date, order_status, total_amount)
            VALUES (?, NOW(), 'ordered', ?)
        `;

        db.query(orderQuery, [user_id, total], (err, orderResult) => {

            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Order insert failed" });
            }

            const orderId = orderResult.insertId;

            // Insert into order_items
            const itemQuery = `
                INSERT INTO order_items (order_id, menu_id, quantity, price_at_time)
                VALUES (?, ?, ?, ?)
            `;

            db.query(itemQuery, [orderId, menu_id, quantity, price], (err2) => {

                if (err2) {
                    console.error(err2);
                    return res.status(500).json({ error: "Order item insert failed" });
                }

                res.json({
                    message: "Order placed successfully",
                    orderId
                });
            });
        });
    });
});

app.get('/api/orders/order/:orderId', (req, res) => {   //myorders page

    const orderId = req.params.orderId;

    const sql = `
    SELECT o.order_id,
           o.order_date,
           o.order_status,
           m.item_name,
           oi.price_at_time
    FROM orders o   
    JOIN order_items oi ON o.order_id = oi.order_id
    JOIN menu m ON oi.menu_id = m.menu_id
    WHERE o.order_id = ?
    `;

    db.query(sql, [orderId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ error: "Order not found" });
        }
        res.json(results[0]);
    });
});

app.get('/api/orders/:userId', (req, res) => {  //fetch order placed by one user

    const userId = req.params.userId;
   
    const sql = `
    SELECT o.order_id,
           o.order_date,
           o.order_status,
           o.total_amount,
           o.payment_status,
           o.payment_method,
           m.item_name
    FROM orders o
    JOIN order_items oi ON o.order_id = oi.order_id
    JOIN menu m ON oi.menu_id = m.menu_id
    WHERE o.user_id = ?
    ORDER BY o.order_date DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Failed to fetch orders" });
        }
        res.json(results);
    });
});

app.get('/api/orders', (req, res) => {  //get orders(manager)

    const sql = `
    SELECT o.order_id,
           o.order_date,
           o.order_status,
           o.payment_status,
           o.payment_method,
           u.name AS user_name,
           m.item_name,
           o.total_amount
    FROM orders o
    JOIN users u ON o.user_id = u.user_id
    JOIN order_items oi ON o.order_id = oi.order_id
    JOIN menu m ON oi.menu_id = m.menu_id
    ORDER BY o.order_date DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Failed to fetch orders" });
        }
        res.json(results);
    });
});
app.put("/api/orders/:id/status", (req, res) => {   //update order status

    console.log("Status update API called");

    const orderId = req.params.id;
    const status = req.body.status;   

    console.log("Order ID:", orderId);
    console.log("New Status:", status);

    let query;
    let values;

    if (status === "completed") {

        query = `
            UPDATE orders 
            SET order_status = ?, 
                payment_status = 'success',
                payment_method = IF(payment_method IS NULL, 'cash', payment_method)
            WHERE order_id = ?
        `;

        values = [status, orderId];

    } else {

        query = `
            UPDATE orders 
            SET order_status = ?
            WHERE order_id = ?
        `;

        values = [status, orderId];
    }

    db.query(query, values, (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Status update failed" });
        }

        console.log("Rows affected:", result.affectedRows);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.json({ message: "Order status updated successfully" });
    });
});

app.put("/api/orders/:id/cancel", (req, res) => {

    const orderId = req.params.id;

    const query = `
        UPDATE orders
        SET order_status = 'cancelled'
        WHERE order_id = ?
    `;

    db.query(query, [orderId], (err, result) => {

        if (err) {
            console.error("Cancel Error:", err);
            return res.status(500).json({ message: "Cancel failed" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({ message: "Order cancelled successfully" });
    });
});

app.post("/payments", (req, res) => {

    const { order_id, payment_method, payment_status, amount } = req.body;

    const insertQuery = `
        INSERT INTO payments (order_id, payment_method, payment_status, amount)
        VALUES (?, ?, ?, ?)
    `;

    db.query(insertQuery, [order_id, payment_method, payment_status, amount], (err) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Payment insert failed" });
        }

        const updateOrderQuery = `
            UPDATE orders
            SET payment_status = ?,
                payment_method = ?
            WHERE order_id = ?
        `;

        db.query(updateOrderQuery, [payment_status, payment_method, order_id], (err2) => {

            if (err2) {
                console.error(err2);
                return res.status(500).json({ message: "Order update failed" });
            }

            res.json({ message: "Payment recorded successfully" });
        });
    });
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});