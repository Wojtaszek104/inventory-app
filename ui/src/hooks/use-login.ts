import { useLogout } from "@/hooks/use-logout";
import { useAppDispatch } from "@/store/hooks";
import { updateSession } from "@/store/session/session.slice";
import { User } from "./use-session.types";
import { setAuthToken } from "@/sync/request";

export const useLogin = () => {
  const logout = useLogout();
  const dispatch = useAppDispatch();

  const login = async ({ jwt, user }: { jwt: string; user: User }) => {
    setAuthToken(jwt);

    console.debug("/hooks/use-login/login() attempting to login user");

    if (!user) {
      console.debug(
        "/hooks/use-login/login() unable to obtain user record while logging in"
      );
      logout.mutate();
      return;
    }

    console.debug("/hooks/use-login/login() obtained user resource:", user);

    dispatch(updateSession({ date: Date.now(), user }));

    console.debug("/hooks/use-login/login() session set:", {
      date: Date.now(),
      user,
    });
  };

  return login;
};
