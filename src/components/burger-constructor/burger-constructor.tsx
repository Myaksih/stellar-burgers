import { selectBurger, selectCheckout, selectSession } from '@selectors';
import { placeOrder, closeCheckout } from '@slices/orders';
import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { TConstructorIngredient } from '@utils-types';

export const BurgerConstructor = (): React.JSX.Element | null => {
  const constructorItems = useSelector(selectBurger);
  const {
    loading: orderRequest,
    data: orderModalData,
    error,
  } = useSelector(selectCheckout);
  const { user, checked } = useSelector(selectSession);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const onOrderClick = (): void => {
    if (!checked || orderRequest) return;
    if (!user) {
      void navigate('/login', { state: { from: '/' } });
      return;
    }
    const { bun, ingredients } = constructorItems;
    if (bun)
      void dispatch(placeOrder([bun._id, ...ingredients.map((i) => i._id), bun._id]));
  };
  const closeOrderModal = (): void => {
    dispatch(closeCheckout());
  };
  const price = useMemo(
    () =>
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      constructorItems.ingredients.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      ),
    [constructorItems]
  );

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <BurgerConstructorUI
        price={price}
        orderRequest={orderRequest}
        constructorItems={constructorItems}
        orderModalData={orderModalData}
        onOrderClick={onOrderClick}
        closeOrderModal={closeOrderModal}
      />
    </>
  );
};
