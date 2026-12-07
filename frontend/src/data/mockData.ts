import type { Product, Customer, Sale, UserProfile } from '../types';

export const mockUser: UserProfile = {
  id: 'user-1',
  business_name: "Mama Ngozi's Provision Store",
  phone: '0803 456 7890',
  is_premium: false, // Change to true to test premium view
  created_at: '2025-11-01T10:00:00Z',
};

export const mockProducts: Product[] = [
  { id: 'p1', name: 'Indomie Noodles (Carton)', price: 4200, stock_quantity: 24, low_stock_threshold: 5, created_at: '2025-11-05T08:00:00Z' },
  { id: 'p2', name: 'Peak Milk (Tin)', price: 850, stock_quantity: 48, low_stock_threshold: 10, created_at: '2025-11-05T08:00:00Z' },
  { id: 'p3', name: 'Golden Penny Semovita 1kg', price: 1200, stock_quantity: 15, low_stock_threshold: 5, created_at: '2025-11-06T09:00:00Z' },
  { id: 'p4', name: 'Dangote Sugar 1kg', price: 950, stock_quantity: 30, low_stock_threshold: 8, created_at: '2025-11-06T09:00:00Z' },
  { id: 'p5', name: 'Power Oil 1L', price: 2800, stock_quantity: 12, low_stock_threshold: 4, created_at: '2025-11-07T10:00:00Z' },
  { id: 'p6', name: 'Kings Vegetable Oil 1L', price: 2600, stock_quantity: 8, low_stock_threshold: 4, created_at: '2025-11-07T10:00:00Z' },
  { id: 'p7', name: 'Bournvita 500g', price: 3200, stock_quantity: 6, low_stock_threshold: 3, created_at: '2025-11-08T11:00:00Z' },
  { id: 'p8', name: 'Milo 400g', price: 2900, stock_quantity: 9, low_stock_threshold: 3, created_at: '2025-11-08T11:00:00Z' },
  { id: 'p9', name: 'Cornflakes 500g', price: 1800, stock_quantity: 14, low_stock_threshold: 5, created_at: '2025-11-09T12:00:00Z' },
  { id: 'p10', name: 'Toothpaste Closeup', price: 650, stock_quantity: 22, low_stock_threshold: 6, created_at: '2025-11-09T12:00:00Z' },
  { id: 'p11', name: 'Detergent Omo 1kg', price: 1500, stock_quantity: 18, low_stock_threshold: 5, created_at: '2025-11-10T08:00:00Z' },
  { id: 'p12', name: 'Bathing Soap (Lux)', price: 450, stock_quantity: 35, low_stock_threshold: 10, created_at: '2025-11-10T08:00:00Z' },
  { id: 'p13', name: 'Rice (Foreign) 50kg', price: 65000, stock_quantity: 4, low_stock_threshold: 2, created_at: '2025-11-11T09:00:00Z' },
  { id: 'p14', name: 'Beans (Oloyin) 1 measure', price: 800, stock_quantity: 40, low_stock_threshold: 10, created_at: '2025-11-11T09:00:00Z' },
  { id: 'p15', name: 'Garri (Ijebu) 1 measure', price: 600, stock_quantity: 50, low_stock_threshold: 15, created_at: '2025-11-12T10:00:00Z' },
  { id: 'p16', name: 'Vegetable (Ugu bundle)', price: 300, stock_quantity: 20, low_stock_threshold: 5, created_at: '2025-11-12T10:00:00Z' },
  { id: 'p17', name: 'Tomatoes (Fresh) 1 paint', price: 2500, stock_quantity: 7, low_stock_threshold: 3, created_at: '2025-11-13T11:00:00Z' },
  { id: 'p18', name: 'Pepper (Fresh) 1 paint', price: 1800, stock_quantity: 5, low_stock_threshold: 2, created_at: '2025-11-13T11:00:00Z' },
  { id: 'p19', name: 'Eggs (Crate)', price: 4200, stock_quantity: 3, low_stock_threshold: 2, created_at: '2025-11-14T08:00:00Z' },
  { id: 'p20', name: 'Bread (Agege)', price: 800, stock_quantity: 25, low_stock_threshold: 8, created_at: '2025-11-14T08:00:00Z' },
  { id: 'p21', name: 'Soft Drink (Coke 50cl)', price: 350, stock_quantity: 60, low_stock_threshold: 12, created_at: '2025-11-15T09:00:00Z' },
  { id: 'p22', name: 'Bottled Water 75cl', price: 200, stock_quantity: 80, low_stock_threshold: 20, created_at: '2025-11-15T09:00:00Z' },
  { id: 'p23', name: 'Biscuits (Digestive)', price: 750, stock_quantity: 28, low_stock_threshold: 8, created_at: '2025-11-16T10:00:00Z' },
  { id: 'p24', name: 'Sardine (Titus)', price: 950, stock_quantity: 16, low_stock_threshold: 5, created_at: '2025-11-16T10:00:00Z' },
  { id: 'p25', name: 'Geisha', price: 1100, stock_quantity: 11, low_stock_threshold: 4, created_at: '2025-11-17T11:00:00Z' },
  { id: 'p26', name: 'Maggi Cube (Pack)', price: 400, stock_quantity: 45, low_stock_threshold: 10, created_at: '2025-11-17T11:00:00Z' },
  { id: 'p27', name: 'Knorr Cube (Pack)', price: 450, stock_quantity: 38, low_stock_threshold: 10, created_at: '2025-11-18T08:00:00Z' },
  { id: 'p28', name: 'Salt (Dangote) 500g', price: 250, stock_quantity: 55, low_stock_threshold: 15, created_at: '2025-11-18T08:00:00Z' },
  { id: 'p29', name: 'Spaghetti (1 pack)', price: 700, stock_quantity: 32, low_stock_threshold: 8, created_at: '2025-11-19T09:00:00Z' },
  { id: 'p30', name: 'Macaroni (1 pack)', price: 650, stock_quantity: 27, low_stock_threshold: 8, created_at: '2025-11-19T09:00:00Z' },
  { id: 'p31', name: 'Groundnut Oil 1L', price: 2400, stock_quantity: 9, low_stock_threshold: 3, created_at: '2025-11-20T10:00:00Z' },
  { id: 'p32', name: 'Palm Oil 1L', price: 1800, stock_quantity: 13, low_stock_threshold: 4, created_at: '2025-11-20T10:00:00Z' },
  { id: 'p33', name: 'Onions (1 paint)', price: 2200, stock_quantity: 6, low_stock_threshold: 2, created_at: '2025-11-21T11:00:00Z' },
  { id: 'p34', name: 'Garlic (small bag)', price: 500, stock_quantity: 18, low_stock_threshold: 5, created_at: '2025-11-21T11:00:00Z' },
  { id: 'p35', name: 'Ginger (small bag)', price: 400, stock_quantity: 15, low_stock_threshold: 5, created_at: '2025-11-22T08:00:00Z' },
];

export const mockCustomers: Customer[] = [
  { id: 'c1', name: 'Mrs. Adeola', phone: '0805 111 2233', total_credit: 12500, created_at: '2025-11-03T10:00:00Z' },
  { id: 'c2', name: 'Mr. Chukwudi', phone: '0803 444 5566', total_credit: 8700, created_at: '2025-11-04T11:00:00Z' },
  { id: 'c3', name: 'Aunty Bisi', phone: '0802 777 8899', total_credit: 4500, created_at: '2025-11-05T09:00:00Z' },
  { id: 'c4', name: 'Brother Emeka', phone: '0809 123 4567', total_credit: 15200, created_at: '2025-11-06T14:00:00Z' },
  { id: 'c5', name: 'Mama Tunde', phone: '0807 987 6543', total_credit: 3200, created_at: '2025-11-07T16:00:00Z' },
  { id: 'c6', name: 'Sister Grace', phone: '0810 555 6677', total_credit: 0, created_at: '2025-11-08T12:00:00Z' },
  { id: 'c7', name: 'Mr. Ojo', phone: '0806 333 2211', total_credit: 9800, created_at: '2025-11-09T13:00:00Z' },
  { id: 'c8', name: 'Mrs. Funke', phone: '0808 444 7788', total_credit: 6100, created_at: '2025-11-10T15:00:00Z' },
];

export const mockSales: Sale[] = [
  {
    id: 's1',
    customer_id: undefined,
    total_amount: 5400,
    payment_type: 'cash',
    items: [
      { product_id: 'p1', product_name: 'Indomie Noodles (Carton)', quantity: 1, unit_price: 4200, subtotal: 4200 },
      { product_id: 'p21', product_name: 'Soft Drink (Coke 50cl)', quantity: 4, unit_price: 350, subtotal: 1400 },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: 's2',
    customer_id: 'c1',
    customer_name: 'Mrs. Adeola',
    total_amount: 6500,
    payment_type: 'credit',
    items: [
      { product_id: 'p5', product_name: 'Power Oil 1L', quantity: 1, unit_price: 2800, subtotal: 2800 },
      { product_id: 'p7', product_name: 'Bournvita 500g', quantity: 1, unit_price: 3200, subtotal: 3200 },
      { product_id: 'p12', product_name: 'Bathing Soap (Lux)', quantity: 1, unit_price: 450, subtotal: 450 },
    ],
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 's3',
    customer_id: undefined,
    total_amount: 3200,
    payment_type: 'cash',
    items: [
      { product_id: 'p2', product_name: 'Peak Milk (Tin)', quantity: 2, unit_price: 850, subtotal: 1700 },
      { product_id: 'p20', product_name: 'Bread (Agege)', quantity: 1, unit_price: 800, subtotal: 800 },
      { product_id: 'p22', product_name: 'Bottled Water 75cl', quantity: 4, unit_price: 200, subtotal: 800 },
    ],
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 's4',
    customer_id: 'c4',
    customer_name: 'Brother Emeka',
    total_amount: 8900,
    payment_type: 'credit',
    items: [
      { product_id: 'p13', product_name: 'Rice (Foreign) 50kg', quantity: 0, unit_price: 65000, subtotal: 0 }, // partial example
      { product_id: 'p3', product_name: 'Golden Penny Semovita 1kg', quantity: 3, unit_price: 1200, subtotal: 3600 },
      { product_id: 'p4', product_name: 'Dangote Sugar 1kg', quantity: 4, unit_price: 950, subtotal: 3800 },
      { product_id: 'p26', product_name: 'Maggi Cube (Pack)', quantity: 4, unit_price: 400, subtotal: 1600 },
    ],
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 's5',
    customer_id: undefined,
    total_amount: 4750,
    payment_type: 'cash',
    items: [
      { product_id: 'p11', product_name: 'Detergent Omo 1kg', quantity: 2, unit_price: 1500, subtotal: 3000 },
      { product_id: 'p10', product_name: 'Toothpaste Closeup', quantity: 1, unit_price: 650, subtotal: 650 },
      { product_id: 'p12', product_name: 'Bathing Soap (Lux)', quantity: 3, unit_price: 450, subtotal: 1350 },
    ],
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
];

// Free plan limit
export const FREE_PRODUCT_LIMIT = 40;
