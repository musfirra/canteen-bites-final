const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
    const { rating, comment, menuItemId } = req.body;

    const menuItem = await MenuItem.findById(menuItemId);

    if (menuItem) {
        const review = new Review({
            name: req.user.name,
            rating: Number(rating),
            comment,
            user: req.user._id,
            menuItem: menuItemId,
        });

        await review.save();

        // Update menu item rating
        const reviews = await Review.find({ menuItem: menuItemId });
        menuItem.reviewCount = reviews.length;
        menuItem.rating =
            reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

        await menuItem.save();

        res.status(201).json({ message: 'Review added' });
    } else {
        res.status(404).json({ message: 'Menu item not found' });
    }
};

// @desc    Get reviews for a menu item
// @route   GET /api/reviews/:menuItemId
// @access  Public
const getReviews = async (req, res) => {
    const reviews = await Review.find({ menuItem: req.params.menuItemId }).populate('user', 'name');
    res.json(reviews);
};

module.exports = {
    createReview,
    getReviews,
};
