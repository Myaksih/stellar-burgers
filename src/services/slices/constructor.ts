import { createSlice, nanoid } from '@reduxjs/toolkit';

import { placeOrder } from './orders';

import type { PayloadAction } from '@reduxjs/toolkit';
import type {
  TConstructorIngredient,
  TConstructorState,
  TIngredient,
} from '@utils-types';

const initialState: TConstructorState = { bun: null, ingredients: [] };

export const constructorSlice = createSlice({
  name: 'burger',
  initialState,
  reducers: {
    addIngredient: {
      prepare: (ingredient: TIngredient) => ({
        payload: { ...ingredient, id: nanoid() },
      }),
      reducer: (state, { payload }: PayloadAction<TConstructorIngredient>) => {
        if (payload.type === 'bun') state.bun = payload;
        else state.ingredients.push(payload);
      },
    },
    removeIngredient: (state, { payload }: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter(({ id }) => id !== payload);
    },
    moveIngredient: (
      state,
      { payload }: PayloadAction<{ id: string; offset: number }>
    ) => {
      const from = state.ingredients.findIndex(({ id }) => id === payload.id);
      const to = from + payload.offset;
      if (from < 0 || to < 0 || to >= state.ingredients.length) return;
      const [ingredient] = state.ingredients.splice(from, 1);
      state.ingredients.splice(to, 0, ingredient);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(placeOrder.fulfilled, () => initialState);
  },
});

export const { addIngredient, removeIngredient, moveIngredient } =
  constructorSlice.actions;
