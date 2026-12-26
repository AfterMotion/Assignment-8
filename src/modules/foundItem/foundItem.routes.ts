import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { FoundItemController } from "./foundItem.controller";
import { createFoundItemSchema } from "./foundItem.validation";

const router = Router();

router.post(
  "/",
  auth,
  validateRequest(createFoundItemSchema),
  FoundItemController.createFoundItem
);
router.get("/", FoundItemController.getFoundItems);

export const FoundItemRoutes = router;
