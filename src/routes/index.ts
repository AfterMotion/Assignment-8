import { Router } from "express";
import { AuthRoutes } from "../modules/auth/auth.routes";
import { ClaimRoutes } from "../modules/claim/claim.routes";
import { FoundItemRoutes } from "../modules/foundItem/foundItem.routes";
import { FoundItemCategoryRoutes } from "../modules/foundItemCategory/foundItemCategory.routes";
import { ProfileRoutes } from "../modules/profile/profile.routes";

const router = Router();

const moduleRoutes = [
  { path: "/", route: AuthRoutes },
  { path: "/found-item-categories", route: FoundItemCategoryRoutes },
  { path: "/found-items", route: FoundItemRoutes },
  { path: "/claims", route: ClaimRoutes },
  { path: "/my-profile", route: ProfileRoutes },
];

for (const { path, route } of moduleRoutes) {
  router.use(path, route);
}

export const ApiRoutes = router;
