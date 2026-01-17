import express from "express";
import { itemController } from "../controllers/item.controller";
import { categoryController } from "../controllers/category.controller";
import { requireLibrarian, requireLogin } from "../middleware/authMiddleware";
import { userBorrowedItemController } from "../controllers/borrowed-item-user.controller";
import { librarianBorrowedItemController } from "../controllers/borrowed-item-librarian.controller";
import { authorContoller } from "../controllers/author.controller";

const router = express.Router();

/**
 * Item
 */
router.get("/items", itemController.getItems);
router.get("/items/:id", itemController.getItem);

router.post("/items", requireLibrarian, itemController.createItem);
router.delete("/items/:id", requireLibrarian, itemController.deleteItem);
router.put("/items/:id", requireLibrarian, itemController.updateItem);

// borrowed-items / user

router.get(
  "/borrowed-items",
  requireLogin,
  userBorrowedItemController.getBorrowedItems
);
router.put(
  "/borrowed-items",
  requireLogin,
  userBorrowedItemController.updateBorrowedItem
);
router.post(
  "/borrowed-items",
  requireLogin,
  userBorrowedItemController.borrowItem
);

// borrowed-items / librarian

router.all("/librarian", requireLibrarian);

router.get(
  "/librarian/borrowed-items",
  librarianBorrowedItemController.getBorrowedItems
);

router.put(
  "/librarian/borrowed-items",
  librarianBorrowedItemController.updateBorrowedItem
);

/**
 * Category
 */
router.get("/categories", categoryController.getCategories);
router.get("/categories/:id", categoryController.getCategory);

router.post("/categories", requireLibrarian, categoryController.createCategory);
router.delete(
  "/categories/:id",
  requireLibrarian,
  categoryController.deleteCategory
);
router.put(
  "/categories/:id",
  requireLibrarian,
  categoryController.updateCategory
);

/**
 * Authors
 */
router.get("/find-authors", authorContoller.findAuthors);

export default router;
