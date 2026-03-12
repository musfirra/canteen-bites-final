const Notification = require('../models/Notification');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getMyNotifications = async (req, res) => {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(notifications);
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
    const notification = await Notification.findById(req.params.id);

    if (notification) {
        notification.isRead = true;
        await notification.save();
        res.json({ message: 'Notification marked as read' });
    } else {
        res.status(404).json({ message: 'Notification not found' });
    }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/readall
// @access  Private
const markAllAsRead = async (req, res) => {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
};

// @desc    Clear all notifications
// @route   DELETE /api/notifications
// @access  Private
const clearAll = async (req, res) => {
    await Notification.deleteMany({ user: req.user._id });
    res.json({ message: 'Notifications cleared' });
};

// @desc    Create a notification (usually internal)
// @access  Private
const createNotification = async (req, res) => {
    const { type, message, orderId } = req.body;
    const notification = await Notification.create({
        user: req.user._id,
        type,
        message,
        orderId,
    });
    res.status(201).json(notification);
};

module.exports = {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    clearAll,
    createNotification,
};
