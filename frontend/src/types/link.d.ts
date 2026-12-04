export interface Link {
  id?: number;
  originalUrl: string;
  slug: string;
  shortUrl: string;
  clicks?: number;
  createdAt: string;
}
