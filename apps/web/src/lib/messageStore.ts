import { IContactMessage, IEmailSubscriber } from '@/models/MessageBoard';

const INITIAL_MESSAGES: IContactMessage[] = [];
const INITIAL_SUBSCRIBERS: IEmailSubscriber[] = [];

declare global {
  // eslint-disable-next-line no-var
  var __hososContactMessagesStore: IContactMessage[] | undefined;
  // eslint-disable-next-line no-var
  var __hososEmailSubscribersStore: IEmailSubscriber[] | undefined;
}

export function getMessagesFallbackStore(): IContactMessage[] {
  if (!globalThis.__hososContactMessagesStore) {
    globalThis.__hososContactMessagesStore = [...INITIAL_MESSAGES];
  }
  return globalThis.__hososContactMessagesStore;
}

export function getSubscribersFallbackStore(): IEmailSubscriber[] {
  if (!globalThis.__hososEmailSubscribersStore) {
    globalThis.__hososEmailSubscribersStore = [...INITIAL_SUBSCRIBERS];
  }
  return globalThis.__hososEmailSubscribersStore;
}

export function upsertSubscriberInFallbackStore(sub: IEmailSubscriber): IEmailSubscriber {
  const store = getSubscribersFallbackStore();
  const normalizedEmail = sub.email.trim().toLowerCase();
  const existingIdx = store.findIndex((s) => s.email.trim().toLowerCase() === normalizedEmail);
  if (existingIdx !== -1) {
    const updated: IEmailSubscriber = {
      ...store[existingIdx],
      name: sub.name || store[existingIdx].name,
      phone: sub.phone || store[existingIdx].phone,
      status: 'ACTIVE',
      tags: Array.from(new Set([...(store[existingIdx].tags || []), ...(sub.tags || [])])),
    };
    store[existingIdx] = updated;
    return updated;
  }
  globalThis.__hososEmailSubscribersStore = [sub, ...store];
  return sub;
}
