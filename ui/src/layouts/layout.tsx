import { NavLink } from "react-router-dom";
import { cn } from "@/utils";
import { ThemeModeToggle } from "@/components/theme-mode-toggle";
import {
  HomeIcon,
  LoaderCircleIcon,
  LogIn,
  LogOutIcon,
  PlusIcon,
  BookOpenIcon,
  ArrowLeft,
  LockIcon, // Import ikony książki
} from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-logout";
import { useLocation } from "@/hooks/use-location";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const NavItem = ({
  name,
  icon,
  to,
}: {
  name: string;
  icon: React.ReactNode;
  to: string;
}) => {
  return (
    <NavLink
      className={({ isActive }) =>
        cn(
          "flex flex-col gap-1.5 py-2 items-center bg-muted text-xs  hover:text-primary rounded-lg group",
          isActive && "font-bold [&>div]:bg-muted-foreground/15"
        )
      }
      to={to}
    >
      <div className="group-hover:bg-muted-foreground/15 w-9 flex items-center justify-center rounded-lg h-9">
        {icon}
      </div>
      {name}
    </NavLink>
  );
};

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { session } = useSession();
  const logout = useLogout();
  const { navigate } = useLocation();

  return (
    <div className="flex flex-col">
      <div className="px-4 bg-muted flex justify-between items-center h-10">
        <NavLink
          className="absolute left-1/2  -translate-x-1/2 flex items-center gap-2 tracking-wide hover:text-primary"
          to="/"
        >
          Biblioteka
        </NavLink>
        <div className="ml-auto flex gap-2">
          {session?.user ? (
            <TooltipProvider>
              <Tooltip delayDuration={200}>
                <TooltipTrigger>
                  <Button
                    disabled={logout.isPending}
                    variant="ghost"
                    size="icon"
                    className="hover:bg-background"
                    onClick={() => {
                      logout.mutate(undefined, {
                        onSuccess() {
                          navigate("/catalog");
                        },
                      });
                    }}
                  >
                    {logout.isPending ? (
                      <LoaderCircleIcon className="mr-2 h-[1.2rem] w-[1.2rem] animate-spin" />
                    ) : (
                      <LogOutIcon className="h-[1.2rem] w-[1.2rem]" />
                    )}
                    <span className="sr-only">Wyloguj się</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Wyloguj się</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <TooltipProvider>
              <Tooltip delayDuration={200}>
                <TooltipTrigger>
                  <NavLink to="/sign-in">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-background"
                    >
                      <LogIn className="h-[1.2rem] w-[1.2rem]" />
                    </Button>
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent>Zaloguj się</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          <ThemeModeToggle />
        </div>
      </div>
      <div className="flex-col flex sm:flex-row">
        <div className="flex gap-4 sm:flex-col items-center sm:w-[80px] bg-muted sm:h-[calc(100vh_-_40px)] px-4 sm:px-0 sm:gap-0 sm:pt-2">
          <NavItem name="Katalog" icon={<HomeIcon />} to="/catalog" />
          {session?.user?.user_metadata.role === "librarian" && (
            <NavItem name="Dodaj" icon={<PlusIcon />} to="/create/category" />
          )}
          {session?.user && (
            <NavItem name="Moje" icon={<BookOpenIcon />} to="/borrowed-items" />
          )}
          {session?.user && session.user.user_metadata.role === "librarian" && (
            <NavItem name="Admin" icon={<LockIcon />} to="/admin" />
          )}
        </div>
        <div className="p-4 flex-1 h-[calc(100vh_-_140px)]">{children}</div>
      </div>
    </div>
  );
};
