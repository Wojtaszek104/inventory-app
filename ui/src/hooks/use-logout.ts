import { useJWT } from "@/hooks/use-jwt/use-jwt";
import { useAppDispatch } from "@/store/hooks";
import {
  reset as resetSessionSlice,
  updateSession,
} from "@/store/session/session.slice";
import { postRequest } from "../sync/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useLogout = () => {
  const dispatch = useAppDispatch();
  const { removeToken, readToken } = useJWT();
  const qc = useQueryClient();

  const clearStores = () => {
    const resetActions = [resetSessionSlice];

    resetActions.forEach((resetAction) => {
      dispatch(resetAction());
    });
  };

  const logout = useMutation({
    mutationFn: async () => {
      if (readToken().token) {
        return await postRequest("/api/auth/sign-out");
      }
    },
    onSuccess: () => {
      clearStores();
      removeToken();
      qc.invalidateQueries();
      dispatch(updateSession({ isSessionLoaded: true }));
    },
  });

  return logout;
};
