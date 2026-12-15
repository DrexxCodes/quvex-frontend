import 'server-only';
import { REVIEW_PAGE_SIZE } from './constants';
import { reviewsPublicApi } from './api';
import type { ReviewPage } from './types';

/** The first page of a store's reviews for the server render. Null lets the browser try again on its own. */
export async function loadStoreReviews(username: string): Promise<ReviewPage | null> {
  try {
    return await reviewsPublicApi.list(username, `limit=${REVIEW_PAGE_SIZE}`, { revalidate: 15 });
  } catch {
    return null;
  }
}
