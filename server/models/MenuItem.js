const mongoose = require('mongoose');

const menuItemSchema = mongoose.Schema(
    {
        name: { type: String, required: true },
        description: { type: String, required: true },
        price: { type: Number, required: true },
        category: { type: String, required: true },
        image: { type: String, required: true },
        isAvailable: { type: Boolean, required: true, default: true },
        isVegetarian: { type: Boolean, required: true, default: false },
        isSpicy: { type: Boolean, required: true, default: false },
        preparationTime: { type: Number, required: true },
        calories: { type: Number },
        rating: { type: Number, required: true, default: 0 },
        reviewCount: { type: Number, required: true, default: 0 },
    },
    {
        timestamps: true,
    }
);

const MenuItem = mongoose.model('MenuItem', menuItemSchema);

module.exports = MenuItem;
