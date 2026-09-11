export interface Notice {
  id: string;
  pgId: string;
  title: string;
  body: string;
  target?: string | null;
  createdAt: Date | string;
}
