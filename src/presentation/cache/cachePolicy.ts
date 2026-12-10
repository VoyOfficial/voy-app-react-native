/**
 * Nearby lists and search results stay useful for a few minutes: the same
 * location and filters return the same places, and navigating back should not
 * hit the network again. After five minutes a remount can refetch.
 */
export const LIST_STALE_TIME_MS = 5 * 60 * 1000;

/**
 * Place details (hours, photos, rating) change less often than a nearby list.
 */
export const DETAILS_STALE_TIME_MS = 10 * 60 * 1000;

/**
 * Drop unused entries half an hour after the last observer leaves, so a
 * session can still restore them without keeping them for the whole process.
 */
export const QUERY_GC_TIME_MS = 30 * 60 * 1000;
