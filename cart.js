document.addEventListener('DOMContentLoaded', () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCountEl = document.getElementById('cart-count');
    const subtotalEl = document.getElementById('subtotal');
    const gstEl = document.getElementById('gst');
    const totalEl = document.getElementById('total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const paymentOptions = document.querySelectorAll('.payment-option');

    let selectedPaymentMethod = null;

    // Load cart from localStorage
    function getCart() {
        const cart = localStorage.getItem('cart');
        return cart ? JSON.parse(cart) : [];
    }

    function saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const cart = getCart();
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountEl) {
            cartCountEl.textContent = count;
        }
    }

    function formatPrice(price) {
        return '₹' + price.toLocaleString('en-IN');
    }

    function renderCart() {
        const cart = getCart();

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart" style="font-size: 4rem; color: #ccc;"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some packages to get started!</p>
                    <a href="/" class="btn btn-primary">Browse Packages</a>
                </div>
            `;
            updateSummary(0, 0, 0);
            return;
        }

        cartItemsContainer.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="item-details">
                    <h3>${item.name}</h3>
                    <p class="item-price">${formatPrice(item.price)} per person</p>
                </div>
                <div class="item-controls">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateQuantity(${index}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${index}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="item-total">${formatPrice(item.price * item.quantity)}</div>
                    <button class="remove-btn" onclick="removeItem(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Calculate totals
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const gst = Math.round(subtotal * 0.18);
        const total = subtotal + gst;

        updateSummary(subtotal, gst, total);
    }

    function updateSummary(subtotal, gst, total) {
        subtotalEl.textContent = formatPrice(subtotal);
        gstEl.textContent = formatPrice(gst);
        totalEl.textContent = formatPrice(total);
    }

    // Make functions global so they can be called from inline onclick
    window.updateQuantity = function (index, change) {
        const cart = getCart();
        cart[index].quantity += change;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        saveCart(cart);
        renderCart();
    };

    window.removeItem = function (index) {
        const cart = getCart();
        cart.splice(index, 1);
        saveCart(cart);
        renderCart();
    };

    // Payment method selection
    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            selectedPaymentMethod = option.dataset.method;
        });
    });

    // Checkout
    checkoutBtn?.addEventListener('click', async () => {
        const cart = getCart();

        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        if (!selectedPaymentMethod) {
            alert('Please select a payment method!');
            return;
        }

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const gst = Math.round(subtotal * 0.18);
        const total = subtotal + gst;

        try {
            const response = await fetch('/api/cart/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: cart,
                    paymentMethod: selectedPaymentMethod,
                    total: total
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert(`Payment successful! Order ID: ${data.orderId}\nTotal: ${formatPrice(total)}`);

                // Clear cart
                localStorage.removeItem('cart');
                updateCartCount();
                renderCart();
            } else {
                alert(data.message || 'Checkout failed');
            }
        } catch (error) {
            console.error('Error during checkout:', error);
            alert('Something went wrong. Please try again.');
        }
    });

    // Initialize
    updateCartCount();
    renderCart();
});
