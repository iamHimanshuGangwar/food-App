import foodModel from "../models/foodModel.js";
import fs from 'fs';

// Add food item
const addFood = async (req, res) => {
    console.log('req.file:', req.file); // Debugging file details
    console.log('req.body:', req.body); // Debugging request body details

    if (!req.file) {
        return res.status(400).send({ success: false, message: 'No file uploaded' });
    }

    if (!req.body.name || !req.body.category) {
        return res.status(400).send({ success: false, message: 'Name and category are required.' });
    }

    const food = new foodModel({
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        category: req.body.category,
        image: req.file.filename,
    });

    try {
        await food.save();
        res.status(201).json({ success: true, message: 'Food added successfully.', data: food });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation failed.',
                errors: error.errors,
            });
        }
        console.error('Error adding food item:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error.' });
    }
};

// List all food items
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find(); // Fetch all food items
        res.status(200).json({ success: true, data: foods });
    } catch (error) {
        console.error('Error fetching food items:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch food items.' });
    }
};

// Remove food item
const removeFood = async (req, res) => {
    const { id } = req.body;

    if (!id) {
        return res.status(400).send({ success: false, message: 'Food ID is required.' });
    }

    try {
        const food = await foodModel.findByIdAndDelete(id);
        if (!food) {
            return res.status(404).send({ success: false, message: 'Food item not found.' });
        }

        // Remove the associated image file
        const imagePath = `uploads/${food.image}`;
        if (fs.existsSync(imagePath)) {
            fs.unlink(imagePath, (err) => {
                if (err) {
                    console.error('Error deleting image file:', err);
                }
            });
        }

        res.status(200).json({ success: true, message: 'Food item removed successfully.', data: food });
    } catch (error) {
        console.error('Error removing food item:', error);
        res.status(500).json({ success: false, message: 'Failed to remove food item.' });
    }
};

export { addFood, listFood, removeFood };
