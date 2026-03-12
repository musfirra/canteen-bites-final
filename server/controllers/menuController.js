const MenuItem = require('../models/MenuItem');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Fetch all menu items
// @route   GET /api/menu
// @access  Public
const getMenuItems = async (req, res) => {
    const menuItems = await MenuItem.find({});
    res.json(menuItems);
};

// @desc    Fetch single menu item
// @route   GET /api/menu/:id
// @access  Public
const getMenuItemById = async (req, res) => {
    const menuItem = await MenuItem.findById(req.params.id);

    if (menuItem) {
        res.json(menuItem);
    } else {
        res.status(404).json({ message: 'Menu item not found' });
    }
};

// @desc    Create a menu item
// @route   POST /api/menu
// @access  Private/Admin
const createMenuItem = async (req, res) => {
    const {
        name,
        description,
        price,
        category,
        image,
        isVegetarian,
        isSpicy,
        preparationTime,
        calories,
    } = req.body;

    const menuItem = new MenuItem({
        name,
        description,
        price,
        category,
        image,
        isVegetarian,
        isSpicy,
        preparationTime,
        calories,
    });

    const createdMenuItem = await menuItem.save();
    res.status(201).json(createdMenuItem);
};

// @desc    Update a menu item
// @route   PUT /api/menu/:id
// @access  Private/Admin
const updateMenuItem = async (req, res) => {
    const {
        name,
        description,
        price,
        category,
        image,
        isAvailable,
        isVegetarian,
        isSpicy,
        preparationTime,
        calories,
    } = req.body;

    const menuItem = await MenuItem.findById(req.params.id);

    if (menuItem) {
        const previousIsAvailable = menuItem.isAvailable;

        menuItem.name = name || menuItem.name;
        menuItem.description = description || menuItem.description;
        menuItem.price = price || menuItem.price;
        menuItem.category = category || menuItem.category;
        menuItem.image = image || menuItem.image;
        menuItem.isAvailable = isAvailable !== undefined ? isAvailable : menuItem.isAvailable;
        menuItem.isVegetarian = isVegetarian !== undefined ? isVegetarian : menuItem.isVegetarian;
        menuItem.isSpicy = isSpicy !== undefined ? isSpicy : menuItem.isSpicy;
        menuItem.preparationTime = preparationTime || menuItem.preparationTime;
        menuItem.calories = calories || menuItem.calories;

        const updatedMenuItem = await menuItem.save();

        if (previousIsAvailable === false && updatedMenuItem.isAvailable === true) {
            const interestedUsers = await User.find({ favorites: updatedMenuItem._id });
            if (interestedUsers.length > 0) {
                const notificationsToCreate = interestedUsers.map(user => ({
                    user: user._id,
                    type: 'system',
                    message: `You added "${updatedMenuItem.name}" to favourites — it is now available!`,
                }));
                await Notification.insertMany(notificationsToCreate);
            }
        }

        res.json(updatedMenuItem);
    } else {
        res.status(404).json({ message: 'Menu item not found' });
    }
};

// @desc    Delete a menu item
// @route   DELETE /api/menu/:id
// @access  Private/Admin
const deleteMenuItem = async (req, res) => {
    const menuItem = await MenuItem.findById(req.params.id);

    if (menuItem) {
        await menuItem.deleteOne();
        res.json({ message: 'Menu item removed' });
    } else {
        res.status(404).json({ message: 'Menu item not found' });
    }
};

module.exports = {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
};
