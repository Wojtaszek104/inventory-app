import {
  createBrowserRouter,
  Navigate,
  RouteObject,
  RouterProvider,
} from "react-router-dom";
import App from "../App";
import { CatalogPage } from "../pages/catalog/catalog-page";
import { CategoryPage } from "../pages/catalog/categories/category-page";
import { ItemPage } from "../pages/catalog/items/item-page";
import { NotFoundPage } from "../pages/not-found/not-found-page";
import { CreatePage } from "../pages/create/create-page";
import { CreateItemPage } from "@/pages/create/create-item-page";
import { CreateCategoryPage } from "@/pages/create/create-category-page";
import { SignUpPage } from "@/pages/sign-up/sign-up-page";
import { SignInPage } from "@/pages/sign-in/sign-in-page";
import { EditCategoryPage } from "@/pages/edit/edit-category-page";
import { EditItemPage } from "@/pages/edit/edit-item-page";
import { BorrowedItemsPage } from "@/pages/borrowed-items/borrowed-page";
import { AdminPage } from "@/pages/admin/admin-page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "*",
        element: <NotFoundPage />,
      },
      {
        path: "/",
        element: <Navigate to="/catalog" />,
      },
      {
        path: "/catalog",
        element: <CatalogPage />,
      },
      {
        path: "/catalog/categories",
        element: <CategoryPage />,
      },
      {
        path: "/catalog/items",
        element: <ItemPage />,
      },
      {
        path: "/create",
        element: <CreatePage />,
        children: [
          {
            path: "item",
            element: <CreateItemPage />,
          },
          {
            path: "category",
            element: <CreateCategoryPage />,
          },
        ],
      },
      {
        path: "/edit/category",
        element: <EditCategoryPage />,
      },
      {
        path: "/catalog/items/edit",
        element: <EditItemPage />,
      },
      {
        path: "/sign-up",
        element: <SignUpPage />,
      },
      {
        path: "/sign-in",
        element: <SignInPage />,
      },
      {
        path: "/borrowed-items",
        element: <BorrowedItemsPage />,
      },
      {
        path: "/admin",
        element: <AdminPage />,
      },
    ],
  },
];

export const Router = () => {
  const router = createBrowserRouter(routes);
  return (
    <>
      <RouterProvider router={router} />
    </>
  );
};
