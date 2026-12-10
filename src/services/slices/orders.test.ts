import * as fixture from '../../../cypress/fixtures/order.json';
import { ordersSlice, placeOrder } from './orders';
const reduce = ordersSlice.reducer;
const ids = fixture.order.ingredients;
const requestId = 'checkout';
describe('checkout reducer', () => {
  const pending = reduce(undefined, placeOrder.pending(requestId, ids));
  it('marks checkout as pending', () => {
    expect(pending.checkout).toEqual({ loading: true, data: null, error: null });
  });
  it('stores the confirmed order', () => {
    expect(
      reduce(pending, placeOrder.fulfilled(fixture.order, requestId, ids)).checkout
    ).toEqual({ loading: false, data: fixture.order, error: null });
  });
  it('records a checkout error', () => {
    expect(
      reduce(pending, placeOrder.rejected(new Error('Offline'), requestId, ids)).checkout
    ).toEqual({ loading: false, data: null, error: 'Offline' });
  });
});
