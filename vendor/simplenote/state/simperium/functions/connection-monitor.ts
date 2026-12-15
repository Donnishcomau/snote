// OMARCHY: modified for snote from Automattic's simplenote-electron (GPLv2); see NOTICE (2026-10-21).
import type { Client } from 'simperium';

import * as S from '../../';

export const start = (client: Client, { dispatch, getState }: S.Store) => {
  let lastMessageAt = -Infinity;

  client.on('message', (data: string) => { // OMARCHY: the frame text, for the heartbeat check below (#79)
    lastMessageAt = Date.now();
    if (!/^\d+:/.test(data)) return; // OMARCHY: a bare `h:` heartbeat reply is not proof of a session (#79)
    if (getState().simperium.connectionStatus !== 'green') {
      dispatch({ type: 'CHANGE_CONNECTION_STATUS', status: 'green' });
    }
  });

  const monitor = setInterval(() => { // OMARCHY: kept, so an ended client's monitor stops (#1135, F621c)
    if (client.reconnect === false) return clearInterval(monitor); // OMARCHY: set by client.end() or a refused token (#1135)
    const timeSinceLastMessage = Date.now() - lastMessageAt;
    const currentStatus = getState().simperium.connectionStatus;
    if (timeSinceLastMessage > 8000 && currentStatus === 'green') {
      dispatch({ type: 'CHANGE_CONNECTION_STATUS', status: 'red' });
    }
  }, 1000);

  window.addEventListener('online', () => {
    if (getState().simperium.connectionStatus === 'offline') {
      dispatch({ type: 'CHANGE_CONNECTION_STATUS', status: 'red' });
    }
  });

  window.addEventListener('offline', () => {
    dispatch({ type: 'CHANGE_CONNECTION_STATUS', status: 'offline' });
  });

  client.on('disconnect', () => {
    dispatch({
      type: 'CHANGE_CONNECTION_STATUS',
      status: navigator.onLine ? 'red' : 'offline',
    });
  });
};
