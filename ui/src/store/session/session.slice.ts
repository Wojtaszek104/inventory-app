import { SessionStore, User } from "@/hooks/use-session.types";
import {
  createListenerMiddleware,
  createSlice,
  isAnyOf,
  PayloadAction,
} from "@reduxjs/toolkit";
import { RootState } from "../root.types";
import {
  removeStorageValue,
  saveStorageValue,
} from "@/hooks/use-storage/use-storage.utils";

const getInitialState = () => ({ session: null as SessionStore | null });

export const sessionSlice = createSlice({
  name: "session",
  initialState: getInitialState(),
  reducers: {
    setSession(state, { payload }: PayloadAction<SessionStore | null>) {
      state.session = payload;
    },
    updateSession(state, { payload }: PayloadAction<Partial<SessionStore>>) {
      state.session = {
        ...((state.session || {}) as SessionStore),
        ...payload,
      };
    },
    reset(state) {
      Object.assign(state, getInitialState());
    },
  },
});

export const { setSession, updateSession, reset } = sessionSlice.actions;

export const selectSession = (state: RootState): SessionStore | null => {
  return state["session"].session;
};

export const selectSessionDate = (state: RootState): number | undefined => {
  return state["session"].session?.date;
};

export const selectSessionUser = (state: RootState): User | undefined => {
  return state["session"].session?.user;
};

export const sessionListenerMiddleware = createListenerMiddleware();
sessionListenerMiddleware.startListening({
  matcher: isAnyOf(setSession, updateSession, reset),
  effect: (action, listenerApi) => {
    const sessionValue = (listenerApi.getState() as RootState)["session"]
      .session;
    if (sessionValue) {
      saveStorageValue({ storageKey: "session", value: sessionValue });
      return;
    }
    removeStorageValue("session");
  },
});
