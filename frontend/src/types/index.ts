export interface Product {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  total_credit: number;
  created_at: string;
}

export interface SaleItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  customer_id?: string;
  customer_name?: string;
  total_amount: number;
  payment_type: 'cash' | 'credit';
  items: SaleItem[];
  created_at: string;
}

export interface CreditPayment {
  id: string;
  customer_id: string;
  amount: number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  business_name: string;
  phone: string;
  is_premium: boolean;
  created_at: string;
}
