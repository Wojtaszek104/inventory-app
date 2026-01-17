import { useSelector } from "react-redux";
import { useJWT } from "@/hooks/use-jwt/use-jwt";
import { useLogin } from "@/hooks/use-login";
import { useStorage } from "@/hooks/use-storage/use-storage";
import { useAppDispatch } from "@/store/hooks";
import {
  selectSession,
  setSession,
  updateSession,
} from "@/store/session/session.slice";
import { SessionStore } from "./use-session.types";
import { useLogout } from "./use-logout";
import { setAuthToken } from "@/sync/request";

const validateSession = (value: unknown): value is SessionStore => {
  return typeof value === "object" && value !== null && "user" in value;
};

export const useSession = () => {
  const { read } = useStorage({
    storageKey: "session",
    fallbackValue: null,
    validate: validateSession,
  });
  const { bearerToken } = useJWT();
  const login = useLogin();
  const logout = useLogout();
  const dispatch = useAppDispatch();
  const session = useSelector(selectSession);

  const saveSession = (session: Partial<SessionStore>) => {
    dispatch(updateSession(session));
  };

  const initSession = async () => {
    console.log("/hooks/use-session/initSession() is starting session");
    const session = read();
    console.log(
      "/hooks/use-session/initSession() obtained item from localstorage",
      session
    );

    if (bearerToken) {
      setAuthToken(bearerToken);
    }

    if (session) {
      dispatch(setSession(session));
    }

    if (session?.user && bearerToken) {
      console.log("/hooks/use-session/initSession() session resurrected");
      await login({ jwt: bearerToken, user: session.user });
      dispatch(updateSession({ isSessionLoaded: true }));
      return;
    }
    dispatch(updateSession({ isSessionLoaded: true }));

    console.log(
      "/hooks/use-session/initSession() found session is stale or lacks necessary data"
    );
    logout.mutate();
  };

  return { initSession, saveSession, session };
};
