export type Role = "admin" | "user" | "seller";
export interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  role: Role;
  sellerStatus?: "pending" | "approved" | "rejected";
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  wishlist: string[];
  createdAt: string;
}
export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  createdAt: string;
}
export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  category?: Category;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  sellerId: string;
  seller?: { name: string; businessName?: string; profileImage?: string };
  status: string;
  isFeatured: boolean;
  views: number;
  reservedOrderId?: string;
  createdAt: string;
  updatedAt: string;
  reviews?: Review[];
  trust?: { rating: number; count: number };
}
export interface ListingsPage {
  items: Listing[];
  total: number;
  page: number;
  pages: number;
}
export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  refundRequested?: boolean;
  timeline: { status: string; at: string }[];
  seller?: { name: string; businessName?: string };
  buyer?: { name: string };
  counterparty?: { name: string };
  payment?: Payment;
  review?: Review | Review[] | null;
}
export interface Payment {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  order?: { buyerId: string; sellerId: string; listingTitle: string };
  buyer?: { name: string; email: string }[];
  seller?: { name: string; email: string }[];
}
export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: { name: string; profileImage?: string };
}
export interface Application {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  user?: { name: string; email: string; role: Role };
}
export interface Notification {
  _id: string;
  message: string;
  read: boolean;
  createdAt: string;
}
export interface Analytics {
  metrics: { label: string; value: number }[];
  recentOrders: Order[];
  recentReviews?: Review[];
  monthly: { _id: string; orders: number; revenue: number }[];
  listingStatus?: { _id: string; count: number }[];
  orderStatus?: { _id: string; count: number }[];
  listingMonthly?: { _id: string; count: number }[];
  categoryCounts?: { name: string; count: number }[];
  approvalTrends?: { _id: string; approved: number; rejected: number }[];
}
export type ProductSuggestion = Pick<
  Listing,
  "_id" | "title" | "price" | "images" | "condition" | "location"
>;
