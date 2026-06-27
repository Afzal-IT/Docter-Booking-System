import Setting from '../models/Setting.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';

export const getPublicSettings = asyncHandler(async (req, res) => {
  let settings = await Setting.findOne();
  if (!settings) settings = await Setting.create({});

  successResponse(res, {
    data: {
      adminCommissionPercentage: settings.adminCommissionPercentage,
      appName: settings.appName,
      logo: settings.logo,
      primaryColor: settings.primaryColor,
    },
  });
});
