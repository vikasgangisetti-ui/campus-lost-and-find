
const API_URL = "http://localhost:5000/api/items";

const itemForm = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");
const formMessage = document.getElementById("formMessage");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

// UPDATE DASHBOARD
async function updateDashboard() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Dashboard update failed");
        }

        const items = await response.json();

        document.getElementById("totalCount").textContent = items.length;

        document.getElementById("lostCount").textContent =
            items.filter(item => item.type === "lost").length;

        document.getElementById("foundCount").textContent =
            items.filter(item => item.type === "found").length;

    } catch (error) {
        console.error("Dashboard error:", error);
    }
}

// LOAD ALL ITEMS
async function loadItems() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load items");
        }

        const items = await response.json();

        displayItems(items);

    } catch (error) {
        console.error(error);
        itemsList.innerHTML =
            "<p>Unable to connect to server. Please start the backend.</p>";
    }
}

// DISPLAY ITEMS WITH IMPROVED CARDS
function displayItems(items) {
    itemsList.innerHTML = "";

    if (items.length === 0) {
        itemsList.innerHTML = "<p>No items found.</p>";
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const type = document.createElement("span");
        type.className = `item-type ${item.type}`;
        type.textContent = item.type.toUpperCase();

        const description = document.createElement("p");
        description.textContent = `Description: ${item.description}`;

        const location = document.createElement("p");
        location.textContent = `📍 Location: ${item.location}`;

        const contact = document.createElement("p");
        contact.textContent = `📞 Contact: ${item.contact}`;

        const date = document.createElement("p");
        date.textContent =
            `📅 Date: ${new Date(item.date).toLocaleDateString()}`;

        // BUTTON CONTAINER
        const buttonContainer = document.createElement("div");
        buttonContainer.className = "card-buttons";

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "✏️ Edit Item";

        editButton.addEventListener("click", () => {
            editItem(item);
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "🗑️ Delete Item";

        deleteButton.addEventListener("click", () => {
            deleteItem(item.id);
        });

        buttonContainer.append(editButton, deleteButton);

        card.append(
            title,
            type,
            description,
            location,
            contact,
            date,
            buttonContainer
        );

        itemsList.appendChild(card);
    });
}

// ADD NEW ITEM
itemForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const newItem = {
        title: document.getElementById("title").value.trim(),
        description: document.getElementById("description").value.trim(),
        location: document.getElementById("location").value.trim(),
        type: document.getElementById("type").value,
        contact: document.getElementById("contact").value.trim()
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
            throw new Error(result.message || "Could not submit item");
        }

        formMessage.textContent = "Item submitted successfully!";
        formMessage.style.color = "green";

        itemForm.reset();

        searchInput.value = "";
        filterType.value = "all";

        await loadItems();
        await updateDashboard();

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.style.color = "red";
    }
});

// SEARCH AND FILTER ITEMS
async function searchItems() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedType = filterType.value;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch items");
        }

        let items = await response.json();

        // SEARCH BY TITLE OR LOCATION
        if (query) {
            items = items.filter(item =>
                item.title.toLowerCase().includes(query) ||
                item.location.toLowerCase().includes(query)
            );
        }

        // FILTER LOST AND FOUND
        if (selectedType !== "all") {
            items = items.filter(item =>
                item.type.trim().toLowerCase() === selectedType
            );
        }

        displayItems(items);

    } catch (error) {
        console.error(error);
        itemsList.innerHTML = "<p>Search failed. Please try again.</p>";
    }
}

// SEARCH BUTTON
document.getElementById("searchButton")
    .addEventListener("click", searchItems);

// FILTER DROPDOWN
filterType.addEventListener("change", searchItems);

// SHOW ALL BUTTON
document.getElementById("showAllButton")
    .addEventListener("click", () => {
        searchInput.value = "";
        filterType.value = "all";
        loadItems();
    });

// DELETE ITEM
async function deleteItem(id) {
    const confirmDelete =
        confirm("Are you sure you want to delete this item?");

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not delete item");
        }

        alert("Item deleted successfully!");

        await searchItems();
        await updateDashboard();

    } catch (error) {
        alert(error.message);
    }
}

// EDIT ITEM
async function editItem(item) {
    const title = prompt("Enter item name:", item.title);
    if (title === null) return;

    const description = prompt("Enter description:", item.description);
    if (description === null) return;

    const location = prompt("Enter location:", item.location);
    if (location === null) return;

    const type = prompt("Enter type (lost or found):", item.type);
    if (type === null) return;

    const contact = prompt("Enter contact number:", item.contact);
    if (contact === null) return;

    const updatedItem = {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        type: type.trim().toLowerCase(),
        contact: contact.trim()
    };

    if (Object.values(updatedItem).some(value => !value)) {
        alert("Please fill all fields.");
        return;
    }

    if (!["lost", "found"].includes(updatedItem.type)) {
        alert("Type must be lost or found.");
        return;
    }

    if (!/^[0-9]{10}$/.test(updatedItem.contact)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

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
            throw new Error(result.message || "Update failed");
        }

        alert("Item updated successfully!");

        await searchItems();
        await updateDashboard();

    } catch (error) {
        alert(error.message);
    }
}

// INITIALIZE WEBSITE
async function initializeWebsite() {
    await Promise.all([
        loadItems(),
        updateDashboard()
    ]);
}

initializeWebsite();
