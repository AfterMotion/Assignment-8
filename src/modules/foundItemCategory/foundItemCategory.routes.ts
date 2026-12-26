import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { FoundItemCategoryController } from "./foundItemCategory.controller";
import { createFoundItemCategorySchema } from "./foundItemCategory.validation";

const router = Router();

router.post(
  "/",
  auth,
  validateRequest(createFoundItemCategorySchema),
  FoundItemCategoryController.createCategory
);

export const FoundItemCategoryRoutes = router;
