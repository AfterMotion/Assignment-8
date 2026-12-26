import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { ClaimController } from "./claim.controller";
import { createClaimSchema, updateClaimStatusSchema } from "./claim.validation";

const router = Router();

router.post(
  "/",
  auth,
  validateRequest(createClaimSchema),
  ClaimController.createClaim
);
router.get("/", auth, ClaimController.getClaims);
router.put(
  "/:claimId",
  auth,
  validateRequest(updateClaimStatusSchema),
  ClaimController.updateClaimStatus
);

export const ClaimRoutes = router;
