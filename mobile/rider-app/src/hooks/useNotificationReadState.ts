import { useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

/**
 * There is no backend concept of read/unread (see
 * backend/app/modules/notifications/ — an empty scaffold), so "mark as
 * read" can't be a real server write today. This is a genuinely
 * working, but explicitly local-only and in-memory, read-state store —
 * it resets on app reload and is never synced anywhere. It exists so
 * the list/detail UI (unread count, "mark as read") is real and
 * functional rather than a static mock, ready to be swapped for a real
 * mutation once a backend endpoint exists.
 *
 * Deliberately kept out of riderQueryKeys (that namespace is
 * documented as server-state reads) — this is local device state, not
 * a cached server response, just piggybacking on the same QueryClient
 * instance as a convenient shared store rather than adding a new
 * dependency for it.
 */
const READ_IDS_KEY = ["local", "notifications-read-ids"] as const;

// useSyncExternalStore requires getSnapshot to return a stable reference
// when nothing has changed — falling back to `new Set()` inline here
// would allocate a fresh object on every call before anything is ever
// marked read, which React (correctly) treats as "the snapshot changed
// every render", causing an infinite re-render loop. One shared empty
// instance keeps the fallback reference stable.
const EMPTY_READ_IDS: ReadonlySet<string> = new Set();

function getReadIds(queryClient: ReturnType<typeof useQueryClient>): ReadonlySet<string> {
  return queryClient.getQueryData<ReadonlySet<string>>(READ_IDS_KEY) ?? EMPTY_READ_IDS;
}

export function useNotificationReadState() {
  const queryClient = useQueryClient();

  const readIds = useSyncExternalStore(
    (onStoreChange) => queryClient.getQueryCache().subscribe(onStoreChange),
    () => getReadIds(queryClient),
  );

  function isRead(id: string): boolean {
    return readIds.has(id);
  }

  function markAsRead(id: string) {
    const next = new Set(getReadIds(queryClient));
    next.add(id);
    queryClient.setQueryData(READ_IDS_KEY, next);
  }

  return { isRead, markAsRead };
}
