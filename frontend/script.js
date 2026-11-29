
// Connect frontend to the deployed Render backend
const API_URL = "https://campus-lost-and-find.onrender.com/api/items";

// Get HTML elements
const itemForm = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");
const formMessage = document.getElementById("formMessage");

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const showAllButton = document.getElementById("showAllButton");
const filterType = document.getElementById("filterType");

// Dashboard elements
const totalCount = document.getElementById("totalCount");
const lostCount = document.getElementById("lostCount");
const foundCount = document.getElementById("foundCount");

// Store all items
let allItems = [];

// Load items from backend
async function loadItems() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load items");
        }

        const data = await response.json();

        allItems = Array.isArray(data) ? data : (data.items || []);

        displayItems(allItems);
        updateDashboard();

    } catch (error) {
        console.error("Error loading items:", error);

        itemsList.innerHTML =
            "<p>Unable to load items. Please try again later.</p>";
    }
}

// Display items on the website
function displayItems(items) {
    itemsList.innerHTML = "";

    if (!items || items.length === 0) {
        itemsList.innerHTML = "<p>No items found.</p>";
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

        const itemDate = item.date
            ? new Date(item.date).toLocaleDateString()
            : "Date unavailable";

        card.innerHTML = `
            <h3>${safe(item.title)}</h3>

            <span class="item-type ${safe(item.type)}">
                ${safe(item.type).toUpperCase()}
            </span>

            <p>${safe(item.description)}</p>
            <p><strong>Location:</strong> ${safe(item.location)}</p>
            <p><strong>Contact:</strong> ${safe(item.contact)}</p>
            <p><strong>Date:</strong> ${safe(itemDate)}</p>

            <div class="card-buttons">
                <button class="edit-btn">Edit Item</button>
                <button class="delete-btn">Delete Item</button>
            </div>
        `;

        card.querySelector(".edit-btn").addEventListener("click", () => {
            editItem(item);
        });

        card.querySelector(".delete-btn").addEventListener("click", () => {
            deleteItem(item.id);
        });

        itemsList.appendChild(card);
    });
}

// Update dashboard statistics
function updateDashboard() {
    totalCount.textContent = allItems.length;

    lostCount.textContent = allItems.filter(
        item => item.type === "lost"
    ).length;

    foundCount.textContent = allItems.filter(
        item => item.type === "found"
    ).length;
}

// Add a new lost or found item
itemForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const location = document.getElementById("location").value.trim();
    const type = document.getElementById("type").value;
    const contact = document.getElementById("contact").value.trim();

    if (!/^\d{10}$/.test(contact)) {
        formMessage.textContent = "Please enter a valid 10-digit contact number.";
        return;
    }

    const newItem = {
        title,
        description,
        location,
        type,
        contact
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newItem)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to add item");
        }

        formMessage.textContent = "Item reported successfully!";

        itemForm.reset();

        await loadItems();

    } catch (error) {
        console.error("Error adding item:", error);
        formMessage.textContent = "Error reporting item. Please try again.";
    }
});

// Edit an existing item
async function editItem(item) {
    const title = prompt("Enter item title:", item.title);
    if (title === null) return;

    const description = prompt("Enter description:", item.description);
    if (description === null) return;

    const location = prompt("Enter location:", item.location);
    if (location === null) return;

    const type = prompt("Enter type (lost or found):", item.type);
    if (type === null) return;

    const contact = prompt("Enter contact number:", item.contact);
    if (contact === null) return;

    if (!title.trim() || !description.trim() || !location.trim()) {
        alert("Please fill in all required details.");
        return;
    }

    if (!["lost", "found"].includes(type.trim().toLowerCase())) {
        alert("Type must be either lost or found.");
        return;
    }

    if (!/^\d{10}$/.test(contact.trim())) {
        alert("Please enter a valid 10-digit contact number.");
        return;
    }

    const updatedItem = {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        type: type.trim().toLowerCase(),
        contact: contact.trim()
    };

    try {
        const response = await fetch(`${API_URL}/${item.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedItem)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update item");
        }

        alert("Item updated successfully!");

        await loadItems();

    } catch (error) {
        console.error("Error updating item:", error);
        alert("Unable to update item. Please try again.");
    }
}

// Delete an item
async function deleteItem(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete item");
        }

        alert("Item deleted successfully!");

        await loadItems();

    } catch (error) {
        console.error("Error deleting item:", error);
        alert("Unable to delete item. Please try again.");
    }
}

// Search items
function searchItems() {
    const searchText = searchInput.value.toLowerCase().trim();

    const filteredItems = allItems.filter(item => {
        return (
            String(item.title || "").toLowerCase().includes(searchText) ||
            String(item.description || "").toLowerCase().includes(searchText) ||
            String(item.location || "").toLowerCase().includes(searchText)
        );
    });

    displayItems(filteredItems);
}

searchButton.addEventListener("click", searchItems);

searchInput.addEventListener("input", searchItems);

// Filter lost and found items
filterType.addEventListener("change", function() {
    const selectedType = filterType.value;

    if (selectedType === "all") {
        displayItems(allItems);
    } else {
        const filteredItems = allItems.filter(
            item => item.type === selectedType
        );

        displayItems(filteredItems);
    }
});

// Show all items
showAllButton.addEventListener("click", function() {
    searchInput.value = "";
    filterType.value = "all";
    displayItems(allItems);
});

// Load items when website opens
loadItems();
