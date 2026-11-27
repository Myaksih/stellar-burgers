import { selectFeed } from '@selectors';
import { loadFeed } from '@slices/orders';
import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { watchOrders } from '@services/order-stream';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { data, error } = useSelector(selectFeed);
  useEffect(() => dispatch(watchOrders(false)), [dispatch]);
  if (!data && !error) return <Preloader />;
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <FeedUI
        orders={data?.orders ?? []}
        handleGetFeeds={() => void dispatch(loadFeed())}
      />
    </>
  );
};
