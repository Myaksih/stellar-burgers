import * as fixture from '../../../cypress/fixtures/user.json';
import { login, userSlice } from './user';
const credentials = { email: fixture.user.email, password: 'test-password' };
const requestId = 'login';
const reduce = userSlice.reducer;
describe('login reducer', () => {
  const pending = reduce(undefined, login.pending(requestId, credentials));
  it('tracks the active request', () => {
    expect(pending.request).toBe(requestId);
  });
  it('stores the authenticated user and ends the request', () => {
    expect(
      reduce(pending, login.fulfilled(fixture.user, requestId, credentials))
    ).toMatchObject({ user: fixture.user, error: null, request: null });
  });
  it('retains the error and ends the failed request', () => {
    expect(
      reduce(pending, login.rejected(new Error('Denied'), requestId, credentials))
    ).toMatchObject({ user: null, error: 'Denied', request: null });
  });
});
