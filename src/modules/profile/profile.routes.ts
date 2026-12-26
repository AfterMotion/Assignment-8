import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { ProfileController } from "./profile.controller";
import { updateProfileSchema } from "./profile.validation";

const router = Router();

router.get("/", auth, ProfileController.getMyProfile);
router.put(
  "/",
  auth,
  validateRequest(updateProfileSchema),
  ProfileController.updateMyProfile
);

export const ProfileRoutes = router;
