import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { ClaimService } from "./claim.service";

const createClaim = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await ClaimService.createClaim(userId, req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Claim created successfully",
    data: result,
  });
});

const getClaims = catchAsync(async (_req: Request, res: Response) => {
  const result = await ClaimService.getClaims();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Claims retrieved successfully",
    data: result,
  });
});

const updateClaimStatus = catchAsync(async (req: Request, res: Response) => {
  const claimId = String(req.params.claimId);
  const result = await ClaimService.updateClaimStatus(claimId, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Claim updated successfully",
    data: result,
  });
});

export const ClaimController = {
  createClaim,
  getClaims,
  updateClaimStatus,
};
