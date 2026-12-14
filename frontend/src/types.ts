export type User = { id: string; name: string; email: string };

export type Property = {
  _id: string;
  title: string;
  description: string;
  price: number;
  propertyType: string;
  address: string;
  city: string;
  state?: string;
  country?: string;
  areaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  images: { url: string; fileId?: string }[];
  owner?: { _id?: string; id?: string; name: string; email?: string } | string;
};

export type Appointment = {
  _id: string;
  property?: Property;
  user?: User | string | null;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  visitDate: string;
  message?: string;
  status: "pending" | "confirmed" | "cancelled";
};

export type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
};
