const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, './')));

// Mock database for users
const users = [];

// Mock cart storage (in-memory)
const cartItems = [];
let orderIdCounter = 1000;

// Mock package data
const packages = [
    { id: '1', name: 'Goa Romantic Escape', price: 89999, type: 'Couple', location: 'Goa', duration: '5 Days / 4 Nights' },
    { id: '2', name: 'Jaipur Heritage Tour', price: 149999, type: 'Family', location: 'Rajasthan', duration: '7 Days / 6 Nights' },
    { id: '3', name: 'Kashmir Adventure', price: 199999, type: 'Group', location: 'Kashmir', duration: '10 Days / 9 Nights' }
];

// API Endpoints
// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'Backend is running' });
});

// Sign Up
app.post('/api/auth/signup', (req, res) => {
    const { username, password } = req.body;

    // Check if user already exists
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'Username already exists' });
    }

    // Basic validation
    if (!username || !password || password.length <= 8) {
        return res.status(400).json({ message: 'Invalid username or password' });
    }

    users.push({ username, password });
    console.log(`New user registered: ${username}`);
    res.status(201).json({ message: 'Registration successful' });
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        console.log(`User logged in: ${username}`);
        res.json({ message: 'Login successful', username });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

// Cart Endpoints
// Get all packages
app.get('/api/packages', (req, res) => {
    res.json(packages);
});

// Get cart items
app.get('/api/cart', (req, res) => {
    res.json(cartItems);
});

// Add item to cart
app.post('/api/cart/add', (req, res) => {
    const { packageId, quantity = 1 } = req.body;

    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) {
        return res.status(404).json({ message: 'Package not found' });
    }

    const existingItem = cartItems.find(item => item.packageId === packageId);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cartItems.push({
            id: Date.now().toString(),
            packageId,
            packageName: pkg.name,
            price: pkg.price,
            quantity
        });
    }

    res.json({ message: 'Item added to cart', cartItems });
});

// Remove item from cart
app.delete('/api/cart/:id', (req, res) => {
    const { id } = req.params;
    const index = cartItems.findIndex(item => item.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Item not found' });
    }

    cartItems.splice(index, 1);
    res.json({ message: 'Item removed', cartItems });
});

// Checkout
app.post('/api/cart/checkout', (req, res) => {
    const { items, paymentMethod, total } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
    }

    if (!paymentMethod) {
        return res.status(400).json({ message: 'Payment method required' });
    }

    // Generate order ID
    const orderId = `ORD${orderIdCounter++}`;

    console.log(`Order ${orderId} placed:`);
    console.log(`- Items: ${items.length}`);
    console.log(`- Payment Method: ${paymentMethod}`);
    console.log(`- Total: ₹${total.toLocaleString('en-IN')}`);

    // Simulate payment processing
    res.json({
        success: true,
        orderId,
        message: 'Order placed successfully',
        total
    });
});

// Serve cart.html
app.get('/cart', (req, res) => {
    res.sendFile(path.join(__dirname, 'cart.html'));
});

// Serve travel.html
app.get('/travel', (req, res) => {
    res.sendFile(path.join(__dirname, 'travel.html'));
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
