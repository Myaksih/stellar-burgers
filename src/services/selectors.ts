import type { RootState } from './store';

export const selectIngredients = (state: RootState): RootState['ingredients']['items'] =>
  state.ingredients.items;
export const selectIngredientsRequest = (state: RootState): RootState['ingredients'] =>
  state.ingredients;
export const selectBurger = (state: RootState): RootState['burger'] => state.burger;
export const selectFeed = (state: RootState): RootState['orders']['feed'] =>
  state.orders.feed;
export const selectHistory = (state: RootState): RootState['orders']['history'] =>
  state.orders.history;
export const selectOrderDetails = (
  state: RootState,
  number: number
): RootState['orders']['details'][number] | undefined => state.orders.details[number];
export const selectCheckout = (state: RootState): RootState['orders']['checkout'] =>
  state.orders.checkout;
export const selectUser = (state: RootState): RootState['user']['user'] =>
  state.user.user;
export const selectSession = (state: RootState): RootState['user'] => state.user;
