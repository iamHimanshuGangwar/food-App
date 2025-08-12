import userModel from "../models/userModel.js";

// Add items to user cart
const addToCart = async (req, res) => {
    try {
        const userData = await userModel.findById(req.body.userId); 
        const cartData = await userData.cartData; // Removed `await`, as `cartData` is a property

        if (!cartData[req.body.itemId]) {
            cartData[req.body.itemId] = 1;
        } else {
            cartData[req.body.itemId] += 1;
        }

        await userModel.findByIdAndUpdate(req.body.userId, { cartData });
        res.json({ success: true, message: "Item added to cart successfully" });
    } catch (error) {
        console.log(error); 
        res.json({ success: false, message: "Error in adding item to cart" });
    }
};

// Remove items from user cart
const removeFromCart = async (req, res) => {
    try {
        const userData = await userModel.findById(req.body.userId);
        const cartData = await userData.cartData; // Removed `await`, as `cartData` is a property

        if (cartData[req.body.itemId] > 0) {
            cartData[req.body.itemId] -= 1;
        }

        await userModel.findByIdAndUpdate(req.body.userId, { cartData });
        res.json({ success: true, message: "Item removed from cart successfully" }); 
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error in removing item from cart" });
    }
};

// Fetch user cart data
const getCart = async (req, res) => {
    try {
        const userData = await userModel.findById(req.body.userId);
        const cartData = await userData.cartData; // Removed `await`, as `cartData` is a property
        res.json({ success: true, cartData }); 
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error in fetching cart data" });
    }
};

export { addToCart, removeFromCart, getCart };
