export interface Review {
  _id: string;
  film: string;
  user: { _id: string; username: string };
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewRequest {
  rating: number;
  comment: string;
}
