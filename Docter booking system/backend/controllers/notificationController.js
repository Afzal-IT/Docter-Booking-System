import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';

export const getNotifications = asyncHandler(async (req, res) => {
    const { unreadOnly } = req.query;
    const query = { userId: req.user._id };
    if (unreadOnly === 'true') query.isRead = false;

    const notifications = await Notification.find(query)
        .sort({ createdAt: -1 })
        .limit(50);

    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    successResponse(res, { data: { notifications, unreadCount } });
});

export const markAsRead = asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);
    if (!notification) throw new AppError('Notification not found', 404);
    if (notification.userId.toString() !== req.user._id.toString()) {
        throw new AppError('Not authorized', 403);
    }

    notification.isRead = true;
    await notification.save();
    successResponse(res, { message: 'Marked as read', data: notification });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    successResponse(res, { message: 'All notifications marked as read' });
});