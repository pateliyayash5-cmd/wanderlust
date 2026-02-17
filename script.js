document.addEventListener('DOMContentLoaded', () => {

    // --- State & Selectors ---
    const landingOverlay = document.getElementById('landing-overlay');
    const mainContent = document.getElementById('main-content');
    let userType = ''; // 'tours' or 'travel'

    // --- Landing Page Logic ---
    const choiceBtns = document.querySelectorAll('.choice-btn');
    const packagesSection = document.getElementById('packages');
    const destSection = document.getElementById('destinations');

    choiceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            userType = btn.dataset.choice;
            console.log(`User selected: ${userType}`);

            if (userType === 'travel') {
                // REDIRECT to the new travel page
                location.href = '/travel';
                return;
            }

            // Animate transition for Tours (staying on same page)
            landingOverlay.classList.add('slide-up');

            // Show main content after animation
            setTimeout(() => {
                mainContent.classList.remove('hidden');
                landingOverlay.style.display = 'none';

                // Tours Mode: Show Packages and Destinations
                packagesSection.classList.remove('hidden');
                destSection.classList.remove('hidden');
            }, 800);
        });

        // --- Cart Management ---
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
            const cartCountEl = document.getElementById('cart-count');
            if (cartCountEl) {
                cartCountEl.textContent = count;
            }
        }

        function addToCart(pkgId, pkgName, pkgPrice) {
            const cart = getCart();
            const existingItem = cart.find(item => item.id === pkgId);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: pkgId,
                    name: pkgName,
                    price: parseInt(pkgPrice),
                    quantity: 1
                });
            }

            saveCart(cart);
            alert(`${pkgName} added to cart!`);
        }

        // Add to Cart Button Listeners
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pkgId = e.currentTarget.dataset.pkgId;
                const pkgName = e.currentTarget.dataset.pkgName;
                const pkgPrice = e.currentTarget.dataset.pkgPrice;

                addToCart(pkgId, pkgName, pkgPrice);
            });
        });

        // Initialize cart count
        updateCartCount();
    });

    // --- Image Slider ---
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;

    function nextSlide() {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }

    if (slides.length > 0) {
        setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    // --- Navbar ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    hamburger?.addEventListener('click', () => {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '100%';
        navLinks.style.left = '0';
        navLinks.style.width = '100%';
        navLinks.style.background = '#fff';
        navLinks.style.padding = '1rem';
    });

    // --- Filtering (Destinations) ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const destCards = document.querySelectorAll('.destination-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            destCards.forEach(card => {
                if (filter === 'all' || card.dataset.region === filter) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // --- Filtering (Packages) & Discount Popups ---
    const pkgFilterBtns = document.querySelectorAll('.pkg-filter-btn');
    const pkgItems = document.querySelectorAll('.package-item');
    const discountModal = document.getElementById('discount-modal');

    pkgFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            pkgFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            // Honeymoon Special Popup
            if (filter === 'couple') {
                setTimeout(() => {
                    discountModal.style.display = 'flex';
                }, 500); // Slight delay for effect
            }

            pkgItems.forEach(item => {
                if (filter === 'all' || item.dataset.type === filter) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // --- Modals (General Close Logic) ---
    const modals = document.querySelectorAll('.modal');
    const closeBtns = document.querySelectorAll('.close-modal, .close-discount');

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(m => m.style.display = 'none');
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // --- Auth Modal ---
    const authBtn = document.getElementById('auth-btn');
    const authModal = document.getElementById('auth-modal');
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');

    authBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        authModal.style.display = 'flex';
    });

    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const target = tab.dataset.tab;
            authForms.forEach(form => {
                if (form.id.includes(target)) {
                    form.classList.add('active');
                } else {
                    form.classList.remove('active');
                }
            });
        });
    });

    // --- Form Validation & Backend Integration ---
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const signupPasswordInput = document.getElementById('signup-password');
    const signupUsernameInput = document.getElementById('signup-username');

    // Login Submission
    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = loginForm.querySelector('input[type="text"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();
            if (response.ok) {
                alert(`Welcome back, ${data.username}!`);
                authModal.style.display = 'none';
                document.getElementById('auth-btn').textContent = `Hi, ${data.username}`;
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Error logging in:', error);
            alert('Something went wrong. Is the backend running?');
        }
    });

    // Sign Up Submission
    signupForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = signupUsernameInput.value;
        const password = signupPasswordInput.value;

        // Frontend Validation
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        if (password.length <= 8 || !hasSpecialChar) {
            alert('Password must be greater than 8 characters and contain at least one special character.');
            signupPasswordInput.style.borderColor = 'red';
            return;
        }

        try {
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();
            if (response.ok) {
                alert('Sign up successful! Please log in.');
                // Switch to login tab
                document.querySelector('.auth-tab[data-tab="login"]').click();
            } else {
                alert(data.message || 'Sign up failed');
            }
        } catch (error) {
            console.error('Error signing up:', error);
            alert('Something went wrong. Is the backend running?');
        }
    });

    // --- Know More Button (Placeholder for Wiki/Map) ---
    const knowMoreBtns = document.querySelectorAll('.know-more-btn');
    const destModal = document.getElementById('dest-modal');
    const modalTitle = document.getElementById('modal-title');
    const mapContainer = document.getElementById('map-container');
    const wikiContent = document.getElementById('wiki-content');

    knowMoreBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const dest = btn.dataset.dest;
            modalTitle.textContent = dest.charAt(0).toUpperCase() + dest.slice(1);

            // Placeholder content - normally this would be an API call
            mapContainer.innerHTML = `<div style="background:#eee; height:200px; display:flex; align-items:center; justify-content:center;">Map of ${dest}</div>`;
            wikiContent.innerHTML = `<p style="padding:1rem;">Here is some information about ${dest} from Wikipedia...</p>`;

            destModal.style.display = 'flex';
        });
    });

});
