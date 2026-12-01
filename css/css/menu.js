
// ==========================================
// SPICESTACK - MENU PAGE JAVASCRIPT
// ==========================================

const dishes = [
    {id:1,name:"Paneer Tikka",price:249,type:"veg",spicy:true,category:"Starters",prep:"Grilled",image:"photo-1567188040759-fb8a883dc6d8",description:"Smoky paneer cubes with Indian spices."},
    {id:2,name:"Veg Spring Rolls",price:179,type:"veg",spicy:false,category:"Starters",prep:"Fried",image:"photo-1544025162-d76694265947",description:"Crispy rolls filled with fresh vegetables."},
    {id:3,name:"Chicken Tikka",price:289,type:"nonveg",spicy:true,category:"Starters",prep:"Grilled",image:"photo-1599487488170-d11ec9c172f0",description:"Tender chicken with aromatic spices."},
    {id:4,name:"Chicken 65",price:269,type:"nonveg",spicy:true,category:"Starters",prep:"Fried",image:"photo-1603894584373-5ac82b2ae398",description:"A spicy and crispy chicken favourite."},
    {id:5,name:"Veg Hakka Noodles",price:199,type:"veg",spicy:false,category:"Main Course",prep:"Stir-fried",image:"photo-1585032226651-759b368d7246",description:"Noodles tossed with fresh vegetables."},
    {id:6,name:"Chicken Fried Rice",price:229,type:"nonveg",spicy:false,category:"Main Course",prep:"Stir-fried",image:"photo-1603133872878-684f208fb84b",description:"Classic fried rice with chicken."},
    {id:7,name:"Veg Biryani",price:219,type:"veg",spicy:true,category:"Main Course",prep:"Rice",image:"photo-1563379091339-03246963d96c",description:"Fragrant rice with vegetables and spices."},
    {id:8,name:"Chicken Dum Biryani",price:299,type:"nonveg",spicy:true,category:"Main Course",prep:"Rice",image:"photo-1563379091339-03246963d96c",description:"Traditional dum-cooked chicken biryani."},
    {id:9,name:"Butter Naan",price:59,type:"veg",spicy:false,category:"Breads",prep:"Baked",image:"photo-1601050690597-df0568f70950",description:"Soft naan finished with butter."},
    {id:10,name:"Garlic Naan",price:79,type:"veg",spicy:false,category:"Breads",prep:"Baked",image:"photo-1601050690597-df0568f70950",description:"Fresh naan with garlic and herbs."},
    {id:11,name:"Dal Makhani",price:189,type:"veg",spicy:false,category:"Main Course",prep:"Curry",image:"photo-1546833999-b9f581a1996d",description:"Slow-cooked lentils in a creamy gravy."},
    {id:12,name:"Paneer Butter Masala",price:239,type:"veg",spicy:false,category:"Main Course",prep:"Curry",image:"photo-1631452180519-c014fe946bc7",description:"Paneer in a rich tomato-butter gravy."},
    {id:13,name:"Butter Chicken",price:289,type:"nonveg",spicy:false,category:"Main Course",prep:"Curry",image:"photo-1603894584373-5ac82b2ae398",description:"Chicken in a creamy tomato gravy."},
    {id:14,name:"Mutton Curry",price:349,type:"nonveg",spicy:true,category:"Main Course",prep:"Curry",image:"photo-1544025162-d76694265947",description:"Slow-cooked mutton in spiced gravy."},
    {id:15,name:"Masala Dosa",price:149,type:"veg",spicy:false,category:"South Indian",prep:"Griddle",image:"photo-1668236543090-82eba5ee5976",description:"Crispy dosa with potato masala."},
    {id:16,name:"Idli Sambar",price:99,type:"veg",spicy:false,category:"South Indian",prep:"Steamed",image:"photo-1589301760014-d929f3979dbc",description:"Soft idlis served with sambar."},
    {id:17,name:"Gobi Manchurian",price:189,type:"veg",spicy:true,category:"Starters",prep:"Fried",image:"photo-1601050690597-df0568f70950",description:"Crispy cauliflower in Indo-Chinese sauce."},
    {id:18,name:"Chilli Chicken",price:249,type:"nonveg",spicy:true,category:"Starters",prep:"Stir-fried",image:"photo-1603894584373-5ac82b2ae398",description:"Chicken tossed in a bold chilli sauce."},
    {id:19,name:"Veg Pulao",price:179,type:"veg",spicy:false,category:"Main Course",prep:"Rice",image:"photo-1563379091339-03246963d96c",description:"Aromatic rice with seasonal vegetables."},
    {id:20,name:"Fish Fry",price:299,type:"nonveg",spicy:true,category:"Starters",prep:"Fried",image:"photo-1519708227418-c8fd9a32b7a2",description:"Fish seasoned with a crisp spice coating."},
    {id:21,name:"Chocolate Brownie",price:129,type:"veg",spicy:false,category:"Desserts",prep:"Baked",image:"photo-1606313564200-e75d5e30476c",description:"Rich chocolate brownie."},
    {id:22,name:"Gulab Jamun",price:89,type:"veg",spicy:false,category:"Desserts",prep:"Sweet",image:"photo-1666190092159-5f3e7d9c0b2a",description:"Soft dumplings in sugar syrup."},
    {id:23,name:"Vanilla Ice Cream",price:99,type:"veg",spicy:false,category:"Desserts",prep:"Chilled",image:"photo-1563805042-7684c019e1cb",description:"Classic creamy vanilla ice cream."},
    {id:24,name:"Mango Lassi",price:109,type:"veg",spicy:false,category:"Drinks",prep:"Chilled",image:"photo-1570197788417-0e82375c9371",description:"Refreshing yoghurt and mango drink."},
    {id:25,name:"Fresh Lime Soda",price:79,type:"veg",spicy:false,category:"Drinks",prep:"Chilled",image:"photo-1513558161293-cdaf765edfd4",description:"Fresh lime with a sparkling finish."}
];

// LOAD SAVED CART
let cart = [];

try {
    const savedCart = JSON.parse(localStorage.getItem("preOrder"));
    if (Array.isArray(savedCart)) {
        cart = savedCart;
    }
} catch (error) {
    cart = [];
}

let currentFilter = "all";

const menuGrid = document.getElementById("menuGrid");
const cartItems = document.getElementById("cartItems");
const menuSearch = document.getElementById("menuSearch");

// DISPLAY MENU
function renderMenu() {
    const search = menuSearch.value.toLowerCase().trim();

    const filtered = dishes.filter(dish => {
        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "veg" && dish.type === "veg") ||
            (currentFilter === "nonveg" && dish.type === "nonveg") ||
            (currentFilter === "spicy" && dish.spicy);

        const matchesSearch =
            dish.name.toLowerCase().includes(search) ||
            dish.category.toLowerCase().includes(search);

        return matchesFilter && matchesSearch;
    });

    menuGrid.innerHTML = "";

    if (filtered.length === 0) {
        menuGrid.innerHTML =
            '<p class="no-results">No dishes found. Try another search.</p>';
        return;
    }

    filtered.forEach(dish => {
        const card = document.createElement("article");
        card.className = "dish-card";

        const image = document.createElement("img");
        image.className = "dish-image";
        image.src =
            `https://images.unsplash.com/${dish.image}?auto=format&fit=crop&w=600&q=80`;
        image.alt = dish.name;
        image.loading = "lazy";

        image.onerror = () => {
            image.src = "https://placehold.co/600x400?text=SpiceStack+Dish";
        };

        const info = document.createElement("div");
        info.className = "dish-info";

        const top = document.createElement("div");
        top.className = "dish-top";

        const name = document.createElement("h3");
        name.textContent = dish.name;

        const price = document.createElement("span");
        price.className = "dish-price";
        price.textContent = `₹${dish.price}`;

        top.append(name, price);

        const description = document.createElement("p");
        description.textContent = dish.description;

        const tags = document.createElement("div");
        tags.className = "dish-tags";

        [
            dish.type === "veg" ? "Vegetarian" : "Non-Veg",
            dish.category,
            dish.spicy ? "Spicy" : "Mild"
        ].forEach(tag => {
            const span = document.createElement("span");
            span.className = "dish-tag";
            span.textContent = tag;
            tags.appendChild(span);
        });

        const addButton = document.createElement("button");
        addButton.className = "add-btn";
        addButton.textContent = "Add to Order +";
        addButton.addEventListener("click", () => addToCart(dish.id));

        info.append(top, description, tags, addButton);
        card.append(image, info);

        menuGrid.appendChild(card);
    });
}

// ADD DISH TO CART
function addToCart(id) {
    const dish = dishes.find(item => item.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
        existing.amount = existing.price * existing.quantity;
    } else {
        cart.push({
            id: dish.id,
            name: dish.name,
            price: dish.price,
            quantity: 1,
            amount: dish.price,
            prep: dish.prep
        });
    }

    updateCart();
}

// CHANGE QUANTITY
function changeQuantity(id, change) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== id);
    } else {
        item.amount = item.price * item.quantity;
    }

    updateCart();
}

// UPDATE CART DISPLAY
function updateCart() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    const subtotal = cart.reduce(
        (sum, item) => sum + item.amount, 0
    );

    const gst = subtotal * 0.05;
    const service = subtotal * 0.10;
    const total = subtotal + gst + service;

    document.getElementById("cartCount").textContent =
        `${count} ${count === 1 ? "item" : "items"}`;

    document.getElementById("subtotal").textContent =
        `₹${subtotal.toFixed(2)}`;

    document.getElementById("gst").textContent =
        `₹${gst.toFixed(2)}`;

    document.getElementById("serviceCharge").textContent =
        `₹${service.toFixed(2)}`;

    document.getElementById("cartTotal").textContent =
        `₹${total.toFixed(2)}`;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty-cart">Your cart is empty. Add a dish to begin!</p>';
    } else {
        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "cart-item";

            const details = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = item.name;

            const amount = document.createElement("small");
            amount.textContent = `₹${item.amount.toFixed(2)}`;

            details.append(title, amount);

            const controls = document.createElement("div");
            controls.className = "quantity-controls";

            const minus = document.createElement("button");
            minus.textContent = "−";
            minus.setAttribute("aria-label", `Remove one ${item.name}`);
            minus.addEventListener("click", () =>
                changeQuantity(item.id, -1)
            );

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.setAttribute("aria-label", `Add one ${item.name}`);
            plus.addEventListener("click", () =>
                changeQuantity(item.id, 1)
            );

            controls.append(minus, quantity, plus);
            row.append(details, controls);
            cartItems.appendChild(row);
        });
    }

    localStorage.setItem("preOrder", JSON.stringify(cart));
}

// FILTER BUTTONS
document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderMenu();
    });
});

// SEARCH
menuSearch.addEventListener("input", renderMenu);

// CONTINUE TO RESERVATION
document.getElementById("preorderBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Please add at least one dish to your order.");
        return;
    }

    window.location.href = "reserve.html";
});

// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// INITIALIZE PAGE
renderMenu();
updateCart();
