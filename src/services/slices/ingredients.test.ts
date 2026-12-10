import * as fixture from '../../../cypress/fixtures/ingredients.json';
import { ingredientsSlice, loadIngredients } from './ingredients';

const reduce = ingredientsSlice.reducer;
const requestId = 'catalog';
const idle = { items: [], loading: false, error: { message: 'Previous error' } };
describe('ingredient request reducer', () => {
  it('starts loading and clears the previous error', () => {
    expect(reduce(idle, loadIngredients.pending(requestId, undefined))).toEqual({
      ...idle,
      loading: true,
      error: null,
    });
  });
  it('stores the returned catalog and finishes loading', () => {
    expect(
      reduce(undefined, loadIngredients.fulfilled(fixture.data, requestId, undefined))
    ).toEqual({ items: fixture.data, loading: false, error: null });
  });
  it('records a failed request and finishes loading', () => {
    const action = loadIngredients.rejected(new Error('Offline'), requestId, undefined);
    expect(reduce(undefined, action)).toEqual({
      items: [],
      loading: false,
      error: action.error,
    });
  });
});
