import { configureStore } from "@reduxjs/toolkit";
import {
  sessionListenerMiddleware,
  sessionSlice,
} from "./session/session.slice";

const storeReducers = {
  session: sessionSlice.reducer,
};

export const store = configureStore({
  reducer: storeReducers,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }).concat(sessionListenerMiddleware.middleware),
});

export type AppDispatch = typeof store.dispatch;
