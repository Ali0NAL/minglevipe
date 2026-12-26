import { friendSchema } from '@minglevipe/core';
import { z } from 'zod';
import type { Client } from './index';
import { none, run } from './run';

export const listFriends = (client: Client) =>
  run(client.rpc('list_friends'), z.array(friendSchema));

export const sendFriendRequest = (client: Client, username: string) =>
  run(client.rpc('send_friend_request', { p_username: username }), none);

export const acceptFriendRequest = (client: Client, userId: string) =>
  run(client.rpc('accept_friend_request', { p_user: userId }), none);

/** Arkadaşlıktan çıkarır, gelen isteği siler ya da gönderilen isteği geri çeker. */
export const removeFriend = (client: Client, userId: string) =>
  run(client.rpc('remove_friend', { p_user: userId }), none);
