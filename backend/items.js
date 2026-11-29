
import express from "express";
import fs from "fs";
import path from "path";

const router = express.Router();

const filePath = path.join(process.cwd(), "items.json");

// Read items
function readItems() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]", "utf8");
    return [];
  }

  const data = fs.readFileSync(filePath, "utf8").trim();

  if (!data) {
    fs.writeFileSync(filePath, "[]", "utf8");
    return [];
  }

  return JSON.parse(data);
}

// Save items
function saveItems(items) {
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2));
}

// Get all items
router.get("/", (req, res) => {
  res.json(readItems());
});

// Add item
router.post("/", (req, res) => {
  const { title, description, location, type, contact } = req.body;

  if (!title || !description || !location || !type || !contact) {
    return res.status(400).json({
      success: false,
      message: "Please fill all required fields"
    });
  }

  const items = readItems();

  const newItem = {
    id: Date.now().toString(),
    title,
    description,
    location,
    type,
    contact,
    date: new Date().toISOString()
  };

  items.push(newItem);
  saveItems(items);

  res.status(201).json({
    success: true,
    message: "Item added successfully",
    item: newItem
  });
});

// Search items
router.get("/search", (req, res) => {
  const query = (req.query.q || "").toLowerCase();

  const results = readItems().filter(item =>
    item.title.toLowerCase().includes(query) ||
    item.location.toLowerCase().includes(query)
  );

  res.json(results);
});

 // Update item
router.put("/:id", (req, res) => {
  const { title, description, location, type, contact } = req.body;

  if (!title || !description || !location || !type || !contact) {
    return res.status(400).json({
      success: false,
      message: "Please fill all required fields"
    });
  }

  const items = readItems();

  const itemIndex = items.findIndex(
    item => item.id === req.params.id
  );

  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: "Item not found"
    });
  }

  items[itemIndex] = {
    ...items[itemIndex],
    title,
    description,
    location,
    type,
    contact
  };

  saveItems(items);

  res.json({
    success: true,
    message: "Item updated successfully",
    item: items[itemIndex]
  });
});

// Delete item
router.delete("/:id", (req, res) => {
  const items = readItems();

  const updatedItems = items.filter(
    item => item.id !== req.params.id
  );

  if (items.length === updatedItems.length) {
    return res.status(404).json({
      success: false,
      message: "Item not found"
    });
  }

  saveItems(updatedItems);

  res.json({
    success: true,
    message: "Item deleted successfully"
  });
});
export default router;
