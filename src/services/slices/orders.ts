import { getFeedsApi, getOrderByNumberApi, getOrdersApi, orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logout } from './user';

import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@services/store';
import type { TOrder, TOrdersData } from '@utils-types';

type RequestState<T> = {
  data: T;
  loading: boolean;
  error: string | null;
};

const requestState = <T>(data: T): RequestState<T> => ({
  data,
  loading: false,
  error: null,
});

export const loadFeed = createAsyncThunk('orders/feed', getFeedsApi, {
  condition: (_, { getState }) => !(getState() as RootState).orders.feed.loading,
});
export const loadHistory = createAsyncThunk('orders/history', getOrdersApi, {
  condition: (_, { getState }) => {
    const { orders, user } = getState() as RootState;
    return !!user.user && !orders.history.loading;
  },
});
export const loadOrder = createAsyncThunk('orders/detail', async (number: number) => {
  const response = await getOrderByNumberApi(number);
  return response.orders?.find((order) => order.number === number) ?? null;
});
export const placeOrder = createAsyncThunk(
  'orders/place',
  async (ids: string[]) => (await orderBurgerApi(ids)).order,
  {
    condition: (_, { getState }) => {
      const { orders, user } = getState() as RootState;
      return !!user.user && !orders.checkout.loading;
    },
  }
);

const initialState = {
  feed: requestState<TOrdersData | null>(null),
  history: { ...requestState<TOrder[] | null>(null), requestId: null as string | null },
  details: {} as Record<number, RequestState<TOrder | null>>,
  checkout: requestState<TOrder | null>(null),
};

export const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    closeCheckout: (state) => {
      if (!state.checkout.loading) state.checkout = initialState.checkout;
    },
    receiveFeed: (state, { payload }: PayloadAction<TOrdersData>) => {
      state.feed.data = payload;
      state.feed.error = null;
    },
    receiveHistory: (state, { payload }: PayloadAction<TOrder[]>) => {
      state.history.data = payload;
      state.history.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFeed.pending, (state) => {
        state.feed.loading = true;
        state.feed.error = null;
      })
      .addCase(loadFeed.fulfilled, (state, { payload }) => {
        state.feed = requestState(payload);
      })
      .addCase(loadFeed.rejected, (state, { error }) => {
        state.feed.loading = false;
        state.feed.error = error.message ?? 'Не удалось загрузить ленту';
      })
      .addCase(loadHistory.pending, (state, { meta }) => {
        state.history.loading = true;
        state.history.error = null;
        state.history.requestId = meta.requestId;
      })
      .addCase(loadHistory.fulfilled, (state, { meta, payload }) => {
        if (state.history.requestId !== meta.requestId) return;
        state.history = { ...requestState(payload), requestId: null };
      })
      .addCase(loadHistory.rejected, (state, { meta, error }) => {
        if (state.history.requestId !== meta.requestId) return;
        state.history.loading = false;
        state.history.error = error.message ?? 'Не удалось загрузить историю';
        state.history.requestId = null;
      })
      .addCase(loadOrder.pending, (state, { meta }) => {
        state.details[meta.arg] = { ...requestState(null), loading: true };
      })
      .addCase(loadOrder.fulfilled, (state, { meta, payload }) => {
        state.details[meta.arg] = requestState(payload);
      })
      .addCase(loadOrder.rejected, (state, { meta, error }) => {
        state.details[meta.arg] = {
          ...requestState(null),
          error: error.message ?? 'Не удалось загрузить заказ',
        };
      })
      .addCase(placeOrder.pending, (state) => {
        state.checkout = { ...requestState(null), loading: true };
      })
      .addCase(placeOrder.fulfilled, (state, { payload }) => {
        state.checkout = requestState(payload);
      })
      .addCase(placeOrder.rejected, (state, { error }) => {
        state.checkout = {
          ...requestState(null),
          error: error.message ?? 'Не удалось оформить заказ',
        };
      })
      .addCase(logout.fulfilled, (state) => {
        state.checkout = initialState.checkout;
        state.history = initialState.history;
      });
  },
});

export const { closeCheckout, receiveFeed, receiveHistory } = ordersSlice.actions;
