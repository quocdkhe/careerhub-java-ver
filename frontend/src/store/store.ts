import { configureStore } from "@reduxjs/toolkit";
import authReducer, { logout } from "./auth.slice";
import modalReducer from "./modal.slice";
import { authEvents, SESSION_EXPIRED_EVENT } from "@/api/api";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    modal: modalReducer,
  },
});

// api.ts can't depend on the store directly (that would create an import
// cycle back through auth.slice.ts), so it broadcasts session expiry as a
// plain event instead — subscribe here.
authEvents.addEventListener(SESSION_EXPIRED_EVENT, () => {
  store.dispatch(logout());
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {auth: AuthState, ...}
export type AppDispatch = typeof store.dispatch;
