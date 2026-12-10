import * as fixture from '../../../cypress/fixtures/ingredients.json';
import {
  addIngredient,
  moveIngredient,
  removeIngredient,
  constructorSlice,
} from './constructor';

const [bun, filling] = fixture.data;
const reduce = constructorSlice.reducer;

describe('burger constructor reducer', () => {
  it('selects a bun and appends a filling', () => {
    const addBun = addIngredient(bun);
    const addFilling = addIngredient(filling);
    expect(reduce(reduce(undefined, addBun), addFilling)).toEqual({
      bun: addBun.payload,
      ingredients: [addFilling.payload],
    });
  });
  const first = addIngredient(filling).payload;
  const second = addIngredient(filling).payload;
  const state = { bun: null, ingredients: [first, second] };
  it('removes only the selected instance of a repeated filling', () => {
    expect(reduce(state, removeIngredient(first.id)).ingredients).toEqual([second]);
  });
  it('moves a filling down and back up', () => {
    const moved = reduce(state, moveIngredient({ id: first.id, offset: 1 }));
    expect(moved.ingredients).toEqual([second, first]);
    expect(reduce(moved, moveIngredient({ id: first.id, offset: -1 }))).toEqual(state);
  });
});
