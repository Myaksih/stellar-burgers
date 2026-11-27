import { loadIngredients } from '@slices/ingredients';
import { checkSession } from '@slices/user';
import React from 'react';
import * as ReactDOMClient from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import App from './components/app/app';
import store from './services/store';

const container = document.getElementById('root')!;
const root = ReactDOMClient.createRoot(container);

void store.dispatch(loadIngredients());
void store.dispatch(checkSession());

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
