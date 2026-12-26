import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { FoundItemCategoryService } from "./foundItemCategory.service";

const createCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await FoundItemCategoryService.createCategory(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Found item category created successfully",
    data: result,
  });
});

export const FoundItemCategoryController = {
  createCategory,
};
