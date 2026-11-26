const P = (id, name, sku, category, supplier, qty, price) => ({ id, name, sku, category, supplier, qty, price })
export const seedProducts = [
  P('p1', 'Logitech M331 Wireless Mouse', 'ELE-1001', 'Electronics', 'Ingram Micro India', 42, 899),
  P('p2', 'Samsung 25W USB-C Charger', 'ELE-1002', 'Electronics', 'Ingram Micro India', 8, 1299),
  P('p3', 'boAt Rockerz 255 Earphones', 'ELE-1003', 'Electronics', 'Ingram Micro India', 0, 1499),
  P('p4', 'Classmate A4 Notebook, 200 pages', 'STA-2001', 'Stationery', 'Navneet Education', 150, 85),
  P('p5', 'Reynolds Trimax Ball Pen, box of 10', 'STA-2002', 'Stationery', 'Navneet Education', 64, 120),
  P('p6', 'Kores A4 Copier Paper, 500 sheets', 'STA-2003', 'Stationery', 'Navneet Education', 9, 320),
  P('p7', 'Godrej Interio Office Chair', 'FUR-3001', 'Furniture', 'Godrej Interio Dealer', 14, 6499),
  P('p8', 'Nilkamal Steel Storage Rack', 'FUR-3002', 'Furniture', 'Godrej Interio Dealer', 5, 4250),
  P('p9', 'Tata Salt, 1 kg', 'GRO-4001', 'Grocery', 'Sri Lakshmi Traders', 220, 28),
  P('p10', 'Fortune Sunflower Oil, 1 L', 'GRO-4002', 'Grocery', 'Sri Lakshmi Traders', 0, 142),
]
const d = n => new Date(Date.now() - n * 864e5).toISOString()
const T = (id, n, p, type, qty, note) => ({ id, date: d(n), productId: p.id, name: p.name, sku: p.sku, type, qty, note })
const [p1, p2, p3, p4, , p6, p7, , p9, p10] = seedProducts
export const seedTransactions = [
  T('t1', 0, p9, 'out', 40, 'Counter sales'), T('t2', 1, p1, 'in', 30, 'Restock'),
  T('t3', 1, p4, 'out', 50, 'School order'), T('t4', 2, p3, 'out', 25, 'Counter sales'),
  T('t5', 3, p7, 'in', 10, 'Restock'), T('t6', 4, p10, 'out', 60, 'Counter sales'),
  T('t7', 5, p2, 'out', 12, 'Counter sales'), T('t8', 6, p6, 'out', 20, 'Office order'),
]
