import { createSlice, nanoid } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    drawer: { open: false, editingId: null, session: 0 },
  },
  reducers: {
    pushToast: {
      reducer(state, { payload }) {
        state.toasts.push(payload);
        if (state.toasts.length > 4) state.toasts.shift();
      },
      prepare({ message, tone = 'info' }) {
        return { payload: { id: nanoid(), message, tone } };
      },
    },
    dismissToast(state, { payload }) {
      state.toasts = state.toasts.filter((t) => t.id !== payload);
    },
    openDrawer(state, { payload }) {
      state.drawer = { open: true, editingId: payload ?? null, session: state.drawer.session + 1 };
    },
    closeDrawer(state) {
      state.drawer.open = false;
    },
  },
});

export const { pushToast, dismissToast, openDrawer, closeDrawer } = uiSlice.actions;
export default uiSlice.reducer;
