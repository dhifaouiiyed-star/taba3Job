import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, toApiError } from '../../api/client';
import { PAGE_SIZE, STATUSES, TYPES } from '../../lib/constants';
import { logout, sessionExpired } from '../auth/authSlice';

const emptyStats = {
  total: 0,
  status: Object.fromEntries(STATUSES.map((s) => [s, 0])),
  type: Object.fromEntries(TYPES.map((t) => [t, 0])),
};

const initialState = {
  items: [],
  total: 0,
  page: 1,
  pages: 1,
  listStatus: 'idle', // idle | loading | succeeded | failed
  loadingMore: false,
  error: null,
  filters: { status: null, type: null, q: '', sort: 'recent' },
  stats: emptyStats,
  statsLoaded: false,
  busy: {}, // id -> true while a mutation runs
};

function buildParams(filters, page) {
  const params = { sort: filters.sort, page, limit: PAGE_SIZE };
  if (filters.status) params.status = filters.status;
  if (filters.type) params.type = filters.type;
  if (filters.q.trim()) params.q = filters.q.trim();
  return params;
}

const matchesFilters = (app, { status, type, q }) => {
  if (status && app.status !== status) return false;
  if (type && app.type !== type) return false;
  if (q.trim()) {
    const needle = q.trim().toLowerCase();
    return [app.company, app.position, app.location].some((v) => v?.toLowerCase().includes(needle));
  }
  return true;
};

export const fetchApplications = createAsyncThunk(
  'applications/fetch',
  async ({ append = false } = {}, { getState, rejectWithValue, signal }) => {
    const { filters, page } = getState().applications;
    try {
      const { data } = await api.get('/applications', {
        params: buildParams(filters, append ? page + 1 : 1),
        signal,
      });
      return { ...data, append };
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

export const fetchStats = createAsyncThunk('applications/stats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/applications/stats');
    return data;
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const createApplication = createAsyncThunk(
  'applications/create',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await api.post('/applications', payload);
      dispatch(fetchStats());
      return data.application;
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

export const updateApplication = createAsyncThunk(
  'applications/update',
  async ({ id, changes }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/applications/${id}`, changes);
      dispatch(fetchStats());
      return data.application;
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

export const deleteApplication = createAsyncThunk(
  'applications/delete',
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await api.delete(`/applications/${id}`);
      dispatch(fetchStats());
      return id;
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    setFilter(state, { payload }) {
      state.filters = { ...state.filters, ...payload };
    },
    resetFilters(state) {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state, { meta }) => {
        if (meta.arg?.append) state.loadingMore = true;
        else state.listStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, { payload }) => {
        state.items = payload.append ? [...state.items, ...payload.items] : payload.items;
        state.total = payload.total;
        state.page = payload.page;
        state.pages = payload.pages;
        state.listStatus = 'succeeded';
        state.loadingMore = false;
      })
      .addCase(fetchApplications.rejected, (state, { payload, meta }) => {
        state.loadingMore = false;
        if (meta.aborted) return;
        state.listStatus = 'failed';
        state.error = payload?.message || 'Could not load applications';
      })
      .addCase(fetchStats.fulfilled, (state, { payload }) => {
        state.stats = payload;
        state.statsLoaded = true;
      })
      .addCase(createApplication.fulfilled, (state, { payload }) => {
        if (matchesFilters(payload, state.filters)) {
          state.items.unshift(payload);
          state.total += 1;
        }
      })
      .addCase(updateApplication.pending, (state, { meta }) => {
        state.busy[meta.arg.id] = true;
      })
      .addCase(updateApplication.fulfilled, (state, { payload }) => {
        delete state.busy[payload.id];
        const idx = state.items.findIndex((a) => a.id === payload.id);
        if (idx === -1) return;
        if (matchesFilters(payload, state.filters)) {
          state.items[idx] = payload;
        } else {
          state.items.splice(idx, 1);
          state.total = Math.max(0, state.total - 1);
        }
      })
      .addCase(updateApplication.rejected, (state, { meta }) => {
        delete state.busy[meta.arg.id];
      })
      .addCase(deleteApplication.pending, (state, { meta }) => {
        state.busy[meta.arg] = true;
      })
      .addCase(deleteApplication.fulfilled, (state, { payload }) => {
        delete state.busy[payload];
        const before = state.items.length;
        state.items = state.items.filter((a) => a.id !== payload);
        if (state.items.length < before) state.total = Math.max(0, state.total - 1);
      })
      .addCase(deleteApplication.rejected, (state, { meta }) => {
        delete state.busy[meta.arg];
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export const { setFilter, resetFilters } = applicationsSlice.actions;
export default applicationsSlice.reducer;

export const selectApplications = (state) => state.applications;
export const selectApplicationById = (id) => (state) =>
  state.applications.items.find((a) => a.id === id) || null;
