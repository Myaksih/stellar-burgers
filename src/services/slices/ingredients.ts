import { getIngredientsApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { SerializedError } from '@reduxjs/toolkit';
import type { TIngredient } from '@utils-types';

export const loadIngredients = createAsyncThunk('ingredients/load', getIngredientsApi);

const initialState: {
  items: TIngredient[];
  loading: boolean;
  error: SerializedError | null;
} = { items: [], loading: true, error: null };

export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadIngredients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadIngredients.fulfilled, (state, { payload }) => {
        state.items = payload;
        state.loading = false;
      })
      .addCase(loadIngredients.rejected, (state, { error }) => {
        state.error = error;
        state.loading = false;
      });
  },
});
