import { selectHistory } from '@selectors';
import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { watchOrders } from '@services/order-stream';
import { useDispatch, useSelector } from '@services/store';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { data, error } = useSelector(selectHistory);
  useEffect(() => dispatch(watchOrders(true)), [dispatch]);
  if (!data && !error) return <Preloader />;
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <ProfileOrdersUI orders={[...(data ?? [])].sort((a, b) => b.number - a.number)} />
    </>
  );
};
