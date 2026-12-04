import { configureStore } from '@reduxjs/toolkit';
import authReducer, { sessionExpired } from '../features/auth/authSlice';
import applicationsReducer from '../features/applications/applicationsSlice';
import uiReducer from '../features/ui/uiSlice';
import { setupInterceptors } from '../api/client';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    applications: applicationsReducer,
    ui: uiReducer,
  },
  devTools: import.meta.env.DEV,
});

setupInterceptors(store, sessionExpired);
