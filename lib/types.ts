export type Tenant = {
  id: string; slug: string; name: string; tagline: string | null; domain: string | null;
  logo_url: string | null; primary_color: string; whatsapp: string | null; phone: string | null;
  email: string | null; city: string | null; country: string | null; currency: string;
  modules: string[]; is_active: boolean;
  address: string | null; opening_hours: string | null; maps_url: string | null;
  review_url: string | null; facebook_url: string | null; instagram_url: string | null;
};
export type Vehicle = {
  id: string; tenant_id: string; name: string; category: string; type: string;
  listing_type: 'rent' | 'sale' | 'order'; price: number | null; sale_price: number | null;
  brand: string | null; model: string | null; transmission: string | null; fuel: string | null;
  seats: number | null; year: number | null; mileage: number | null; status: string;
  badge: string | null; image_url: string | null; gallery: string[]; features: string[];
  description: string | null; deposit: number | null; is_featured: boolean; sort_order: number;
  owner_id: string | null;
};
export type Apartment = {
  id: string; tenant_id: string; title: string; description: string | null; city: string | null;
  district: string | null; bedrooms: number; bathrooms: number; capacity: number;
  price_night: number | null; price_month: number | null; deposit: number | null;
  amenities: string[]; image_url: string | null; gallery: string[]; video_url: string | null;
  verified: boolean; status: string; is_featured: boolean; sort_order: number;
  listing_type: 'furnished_rent' | 'rent' | 'sale'; property_type: string;
  price_sale: number | null; surface_m2: number | null; owner_id: string | null;
};
export type Booking = {
  id: string; tenant_id: string; vehicle_id: string | null; apartment_id: string | null;
  start_date: string; end_date: string; customer_name: string; customer_phone: string;
  customer_email: string | null; notes: string | null; total_price: number | null;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'; created_at: string;
};
export type Lead = {
  id: string; tenant_id: string; kind: 'order' | 'sale_inquiry' | 'contact' | 'quote' | 'visit' | 'owner';
  vehicle_id: string | null; apartment_id: string | null; name: string; phone: string;
  email: string | null; message: string | null; details: Record<string, unknown>;
  status: 'new' | 'contacted' | 'quoted' | 'won' | 'lost'; created_at: string;
};
export type Owner = {
  id: string; tenant_id: string; name: string; phone: string | null; email: string | null;
  commission_pct: number | null; notes: string | null; created_at: string;
};
export type BlockedRange = { start_date: string; end_date: string };
