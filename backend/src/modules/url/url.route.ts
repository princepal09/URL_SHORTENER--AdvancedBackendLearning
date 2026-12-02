import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { createUrlSchema, updateUrlSchema } from "./url.schema.js";
import { authMiddleware } from "../../middlewares/authentication.middleware.js";
import { UrlController } from "./url.controller.js";
import { shortUrlTokenBuckerRateLimit } from "../../middlewares/rate-limit/short-url-token-bucket-rate-limit-middleware.js";

const router = express.Router();

const userController = new UrlController();

//CREATE URL
router.post(
  "/",
  authMiddleware,
  shortUrlTokenBuckerRateLimit,
  validate(createUrlSchema),
  userController.createshortUrl,
);

// Register fixed paths before the public /:shortCode route.
router.get("/usage", authMiddleware, userController.getUsage);

//REDIRECT TO URL
router.get("/:shortCode", userController.redirectToOriginURL);

//UPDATE URL
router.patch(
  "/:shortCode",
  validate(updateUrlSchema),
  authMiddleware,
  userController.updateOriginalUrl,
);

// GET ALL USERS
router.get("/", authMiddleware, userController.getUserUrls);

//GET ANALYTICS
router.get("/:id/analytics", authMiddleware, userController.getUrlAnalytics);

export default router;
