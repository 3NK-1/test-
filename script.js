// Restaurant data
const restaurants = [
    {
        id: "1",
        name: "Al Chef Restaurant",
        image: "assets/images/restaurant1.jpg",
        rating: 4.8,
        cuisine: "Arabic",
        deliveryTime: "30-45 minutes",
        description: "Restaurant serving authentic Arabic cuisine"
    },
    {
        id: "2",
        name: "Pizza House",
        image: "assets/images/restaurant2.jpg",
        rating: 4.5,
        cuisine: "Italian",
        deliveryTime: "25-40 minutes",
        description: "Delicious Italian pizza and pasta"
    },
    {
        id: "3",
        name: "Sushi Time",
        image: "assets/images/restaurant3.jpg",
        rating: 4.7,
        cuisine: "Japanese",
        deliveryTime: "35-50 minutes",
        description: "Premium sushi and Japanese cuisine"
    }
];

// Initialize app
document.addEventListener("DOMContentLoaded", function() {
    renderRestaurants();
    initDarkMode();
    setupEventListeners();
    updateCartCounter();
    setupSearch();
});

// Dark mode system
function initDarkMode() {
    const isDarkMode = localStorage.getItem("darkMode") === "true";
    if (isDarkMode) {
        document.body.classList.add("dark-mode");
        updateThemeIcon(true);
    }
}

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    const isDarkMode = document.body.classList.contains("dark-mode");
    localStorage.setItem("darkMode", isDarkMode);
    updateThemeIcon(isDarkMode);
}

function updateThemeIcon(isDarkMode) {
    const icon = document.querySelector("#theme-toggle i");
    if (icon) {
        icon.className = isDarkMode ? "fas fa-sun" : "fas fa-moon";
        const textSpan = icon.nextElementSibling;
        if (textSpan) {
            textSpan.textContent = isDarkMode ? "Light Mode" : "Dark Mode";
        }
    }
}

// Restaurant functions
function renderRestaurants(filter = "") {
    const container = document.getElementById("restaurants-container");
    if (!container) return;

    let filteredRestaurants = filter ? 
        restaurants.filter(r => 
            r.name.toLowerCase().includes(filter.toLowerCase()) || 
            r.cuisine.toLowerCase().includes(filter.toLowerCase())
        ) : restaurants;

    if (filteredRestaurants.length === 0) {
        container.innerHTML = `
            <div class="no-results animate__animated animate__fadeIn">
                <i class="fas fa-search"></i>
                <p>No matching results found</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredRestaurants.map(restaurant => `
        <div class="restaurant-card animate__animated animate__fadeIn">
            <div class="restaurant-image-container" onclick="openRestaurant('${restaurant.id}')">
                <img src="${restaurant.image}" alt="${restaurant.name}" class="restaurant-image">
                <div class="restaurant-overlay">
                    <button class="btn btn-primary btn-order" onclick="event.stopPropagation(); quickOrder('${restaurant.id}')">
                        <i class="fas fa-bolt"></i> Quick Order
                    </button>
                </div>
            </div>
            <div class="restaurant-info">
                <h3>${restaurant.name}</h3>
                <p>${restaurant.cuisine} • ${restaurant.deliveryTime}</p>
                <div class="restaurant-meta">
                    <span class="restaurant-rating">
                        <i class="fas fa-star"></i> ${restaurant.rating}
                    </span>
                    <button class="btn btn-outline" onclick="event.stopPropagation(); openRestaurant('${restaurant.id}')">
                        <i class="fas fa-utensils"></i> Order
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

function openRestaurant(id) {
    window.location.href = `restaurant.html?id=${id}`;
}

function quickOrder(restaurantId) {
    // In a real app: could open a quick order menu
    openRestaurant(restaurantId);
}

// Cart system
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(item) {
    if (!item || !item.id || !item.name || isNaN(item.price)) {
        console.error("Invalid item data:", item);
        return;
    }

    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: parseFloat(item.price),
            image: item.image || "assets/images/food-placeholder.jpg",
            quantity: 1,
            restaurantId: item.restaurantId,
            restaurantName: item.restaurantName
        });
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCounter();
    showToast(`${item.name} added to cart`);
}

function updateCartCounter() {
    const counter = document.querySelector(".cart-counter");
    if (counter) {
        const totalItems = cart.reduce((total, item) => total + (item.quantity || 1), 0);
        counter.textContent = totalItems;
    }
}

function updateQuantity(itemId, change) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    if (itemIndex !== -1) {
        cart[itemIndex].quantity = (cart[itemIndex].quantity || 1) + change;
        
        if (cart[itemIndex].quantity < 1) {
            cart.splice(itemIndex, 1);
        }
        
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartCounter();
        
        // Refresh cart display if on cart page
        if (document.getElementById("cart-items")) {
            loadCartItems();
        }
    }
}

function removeItem(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCounter();
    
    // Refresh cart display if on cart page
    if (document.getElementById("cart-items")) {
        loadCartItems();
    }
}

function loadCartItems() {
    const container = document.getElementById("cart-items");
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <a href="index.html" class="btn btn-primary">Browse Restaurants</a>
            </div>
        `;
        document.querySelector(".cart-summary").style.display = "none";
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-details">
                <h3>${item.name}</h3>
                <p class="restaurant-name">${item.restaurantName || 'Restaurant'}</p>
                <p class="item-price">${item.price.toFixed(2)} SAR</p>
                <div class="item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity-value">${item.quantity || 1}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <button class="remove-item" onclick="removeItem('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join("");

    calculateCartTotal();
    document.querySelector(".cart-summary").style.display = "block";
}

function calculateCartTotal() {
    const subtotal = cart.reduce((sum, item) => {
        return sum + (item.price * (item.quantity || 1));
    }, 0);
    
    const deliveryFee = 15;
    const total = subtotal + deliveryFee;
    
    if (document.getElementById("subtotal")) {
        document.getElementById("subtotal").textContent = `${subtotal.toFixed(2)} SAR`;
        document.getElementById("total").textContent = `${total.toFixed(2)} SAR`;
    }
}

// Search system
function setupSearch() {
    const searchInput = document.getElementById("search-input");
    const searchBtn = document.getElementById("search-btn");

    if (searchInput && searchBtn) {
        searchBtn.addEventListener("click", () => performSearch());
        searchInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") performSearch();
        });
    }
}

function performSearch() {
    const searchTerm = document.getElementById("search-input").value.trim();
    if (searchTerm) {
        renderRestaurants(searchTerm);
        document.querySelector(".section-title").textContent = `Search Results: "${searchTerm}"`;
    }
}

// Event listeners
function setupEventListeners() {
    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", toggleDarkMode);
    }
}

// Notifications
function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast animate__animated animate__fadeInUp";
    toast.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add("animate__fadeOut");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Make functions globally available
window.toggleDarkMode = toggleDarkMode;
window.openRestaurant = openRestaurant;
window.addToCart = addToCart;
window.quickOrder = quickOrder;
window.updateCartCounter = updateCartCounter;
window.updateQuantity = updateQuantity;
window.removeItem = removeItem;
window.loadCartItems = loadCartItems;