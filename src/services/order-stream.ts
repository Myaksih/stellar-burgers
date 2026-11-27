import { getCookie } from '@utils/cookie';

import { loadFeed, loadHistory, receiveFeed, receiveHistory } from './slices/orders';

import type { AppDispatch } from './store';
import type { TOrdersData } from '@utils-types';

const reconnectDelay = 5000;

export const watchOrders = (personal: boolean) => (dispatch: AppDispatch) => {
  let active = true;
  let socket: WebSocket | undefined;
  let timer: number | undefined;
  const connect = async (): Promise<void> => {
    if (personal) await dispatch(loadHistory());
    else await dispatch(loadFeed());
    if (!active) return;
    const url = new URL(
      personal ? '/orders' : '/orders/all',
      process.env.BURGER_API_URL
    );
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    if (personal)
      url.searchParams.set(
        'token',
        getCookie('accessToken')?.replace(/^Bearer /i, '') ?? ''
      );
    socket = new WebSocket(url);
    socket.onmessage = ({ data }: MessageEvent<string>): void => {
      if (!active) return;
      try {
        const update = JSON.parse(data) as TOrdersData & { success: boolean };
        if (update.success && Array.isArray(update.orders)) {
          if (personal) dispatch(receiveHistory(update.orders));
          else dispatch(receiveFeed(update));
        } else socket?.close();
      } catch {
        socket?.close();
      }
    };
    socket.onclose = (): void => {
      if (active) timer = window.setTimeout(() => void connect(), reconnectDelay);
    };
  };
  void connect();
  return (): void => {
    active = false;
    window.clearTimeout(timer);
    socket?.close();
  };
};
