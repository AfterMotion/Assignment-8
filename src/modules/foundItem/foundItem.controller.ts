import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { FoundItemService } from "./foundItem.service";

const createFoundItem = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await FoundItemService.createFoundItem(userId, req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Found item reported successfully",
    data: result,
  });
});

const getFoundItems = catchAsync(async (req: Request, res: Response) => {
  const result = await FoundItemService.getFoundItems(
    req.query as Record<string, unknown>
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Found items retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

export const FoundItemController = {
  createFoundItem,
  getFoundItems,
};
