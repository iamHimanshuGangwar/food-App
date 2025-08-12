import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { addFood, listFood, removeFood } from '../controllers/foodController.js';

const foodRouter = express.Router();

// Image storage engine
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir); // Create directory if missing
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`); // Generate unique filename
    }
});

// File upload configuration
const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true); // Accept valid image files
        } else {
            cb(new Error('Only image files are allowed!'), false); // Reject invalid file types
        }
    }
});

// Route to add a food item with image upload
foodRouter.post('/add', upload.single('image'), async (req, res) => {
    try {
        await addFood(req, res); // Call the `addFood` controller
    } catch (error) {
        res.status(500).send({ success: false, message: error.message }); // Handle errors
    }
});

// Route to list all food items
foodRouter.get('/list', async (req, res) => {
    try {
        await listFood(req, res); // Call the `listFood` controller
    } catch (error) {
        res.status(500).send({ success: false, message: error.message }); // Handle errors
    }
});

// Route to remove a food item
foodRouter.post('/remove', async (req, res) => {
    try {
        await removeFood(req, res); // Call the `removeFood` controller
    } catch (error) {
        res.status(500).send({ success: false, message: error.message }); // Handle errors
    }
});

export default foodRouter;
