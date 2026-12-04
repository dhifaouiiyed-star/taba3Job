import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, toApiError } from '../../api/client';

const initialState = {
  user: null,
  /** idle -> checking -> authenticated | guest */
  status: 'idle',
  submitting: false,
  error: null,
  fieldErrors: {},
};

export const fetchSession = createAsyncThunk(
  'auth/fetchSession',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/me');
      return data.user;
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
  { condition: (_, { getState }) => getState().auth.status === 'idle' },
);

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    return data.user;
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload);
    return data.user;
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout');
  } catch {
    // The cookie is cleared server side; locally we sign out regardless.
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired(state) {
      state.user = null;
      state.status = 'guest';
    },
    clearAuthError(state) {
      state.error = null;
      state.fieldErrors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSession.pending, (state) => {
        state.status = 'checking';
      })
      .addCase(fetchSession.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.status = 'authenticated';
      })
      .addCase(fetchSession.rejected, (state) => {
        state.user = null;
        state.status = 'guest';
      })
      .addCase(logout.fulfilled, () => ({ ...initialState, status: 'guest' }));

    [login, register].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.submitting = true;
          state.error = null;
          state.fieldErrors = {};
        })
        .addCase(thunk.fulfilled, (state, { payload }) => {
          state.submitting = false;
          state.user = payload;
          state.status = 'authenticated';
        })
        .addCase(thunk.rejected, (state, { payload }) => {
          state.submitting = false;
          state.error = payload?.message || 'Something went wrong';
          state.fieldErrors = payload?.fields || {};
        });
    });
  },
});

export const { sessionExpired, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
