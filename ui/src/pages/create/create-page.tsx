import { Link, Navigate, Outlet } from "react-router-dom";
import { ChevronDownIcon } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/hooks/use-session";
import { useLocation } from "@/hooks/use-location";

const pathToLabel = {
  "/create/category": "Kategorie",
  "/create/item": "Książke",
};

export const CreatePage = () => {
  const { session } = useSession();

  const location = useLocation();

  if (session && session.user?.user_metadata?.role !== "librarian") {
    return <Navigate to="/catalog" />;
  }

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Dodaj</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <DropdownMenu>
              <DropdownMenuTrigger className="text-foreground flex items-center gap-1">
                {pathToLabel[location.pathname as keyof typeof pathToLabel]}
                <ChevronDownIcon className="w-4 h-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <Link to="/create/category">
                  <DropdownMenuItem>Kategorie</DropdownMenuItem>
                </Link>
                <Link to="/create/item">
                  <DropdownMenuItem>Książkę</DropdownMenuItem>
                </Link>
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Outlet />
    </>
  );
};
