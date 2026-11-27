import {
  selectIngredients,
  selectFeed,
  selectHistory,
  selectOrderDetails,
} from '@selectors';
import { loadOrder } from '@slices/orders';
import { Preloader, OrderInfoUI } from '@ui';
import { useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const number = Number(useParams().number);
  const dispatch = useDispatch();
  const detail = useSelector((state) => selectOrderDetails(state, number));
  const feed = useSelector(selectFeed);
  const history = useSelector(selectHistory);
  const cached =
    history.data?.find((o) => o.number === number) ??
    feed.data?.orders.find((o) => o.number === number);
  const orderData = cached ?? detail?.data;
  useEffect(() => {
    if (!cached && !detail && Number.isSafeInteger(number))
      void dispatch(loadOrder(number));
  }, [cached, detail, dispatch, number]);
  const ingredients = useSelector(selectIngredients);

  /* Готовим данные для отображения */
  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!orderInfo) {
    return Number.isSafeInteger(number) && (!detail || detail.loading) ? (
      <Preloader />
    ) : (
      <p>{detail?.error ?? 'Заказ не найден'}</p>
    );
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
