import { rootReducer } from './rootReducer';

describe('rootReducer', () => {
  it('initializes every slice for an unknown action', () => {
    const emptyRequest = { data: null, loading: false, error: null };
    expect(rootReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual({
      burger: { bun: null, ingredients: [] },
      ingredients: { items: [], loading: true, error: null },
      user: { user: null, checked: false, request: null, error: null },
      orders: {
        feed: emptyRequest,
        checkout: emptyRequest,
        history: { ...emptyRequest, requestId: null },
        details: {},
      },
    });
  });
});
