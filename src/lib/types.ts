export type Category = {
  id: string;
  slug: string;
  name: string;
  sort_order: number;
};

export type ProductOption = {
  label: string; // e.g. "Dorado", "Talla 8"
  in_stock: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  category: string; // category slug
  variant: string | null; // e.g. "Disponible también en dorado"
  size_note: string | null; // e.g. "Talla 9"
  type: string | null; // subtype, used mainly in summer-sale (pulsera/aretes/collar/set)
  on_sale: boolean;
  active: boolean;
  in_stock: boolean; // overall availability, independent of active/visible
  stock_quantity: number | null; // unidades disponibles; null = no se trackea cantidad
  sizes: ProductOption[]; // selectable sizes, empty = talla única/regulable
  colors: ProductOption[]; // selectable colors, empty = un solo color
  images: string[];
  sort_order: number;
};

export type ShippingZone = {
  id: string;
  name: string; // e.g. "San Isidro, Miraflores, San Borja"
  price: number;
  sort_order: number;
  active: boolean;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
};

export type SiteSettings = {
  brand_name: string;
  tagline: string;
  about: string;
  whatsapp: string; // international format, digits only, e.g. 51943050080
  whatsapp_display: string;
  instagram: string;
  instagram_handle: string;
  badges: string[];
  mp_surcharge_percent: number;
  hero_image: string | null;
  logo_url: string | null;
  warehouse_address: string;
};

export type DeliveryAddress = {
  street: string; // Calle / Avenida
  number: string; // Número
  unit: string; // Interior / Depto. (opcional)
  district: string; // Distrito
  city: string; // Ciudad
  region: string; // Departamento
};

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};

export type OrderStatus = "pending" | "approved" | "rejected" | "cancelled";

export type Order = {
  id: string;
  mp_preference_id: string | null;
  mp_payment_id: string | null;
  status: OrderStatus;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_zone: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  surcharge: number;
  total: number;
  created_at: string;
};
