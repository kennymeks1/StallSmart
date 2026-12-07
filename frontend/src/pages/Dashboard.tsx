import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  ShoppingCart,
  Package,
  Plus,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { formatCurrency } from '../lib/utils';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface Stats {
  todayTotal: number;
  todayCount: number;
  totalCredit: number;
  lowStockCount: number;
  totalProducts: number;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, productsRes] = await Promise.all([
          api.get('/sales/stats'),
          api.get('/products'),
        ]);
        setStats(statsRes.data);
        setProducts(productsRes.data.slice(0, 8)); // show latest 8
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSell = (productId: string) => {
    // Navigate to New Sale. We can later pre-select the product if needed.
    navigate('/sales/new');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const hasProducts = (stats?.totalProducts || 0) > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">
            Welcome back, {user?.name}! Here's how your stall is doing today.
          </p>
        </div>
        <Link to="/sales/new">
          <Button className="w-full sm:w-auto">
            <ShoppingCart size={18} className="mr-2" />
            New Sale
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">Today's Sales</p>
              <p className="text-lg sm:text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(stats?.todayTotal || 0)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {stats?.todayCount || 0} transactions
              </p>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">Credit Owed</p>
              <p className="text-lg sm:text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(stats?.totalCredit || 0)}
              </p>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">Low Stock</p>
              <p className="text-lg sm:text-2xl font-bold text-slate-900 mt-1">
                {stats?.lowStockCount || 0}
              </p>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">Products</p>
              <p className="text-lg sm:text-2xl font-bold text-slate-900 mt-1">
                {stats?.totalProducts || 0}
              </p>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Conditional Content */}
      {!hasProducts ? (
        /* Getting Started - only when no products */
        <Card>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Getting Started</h3>
          <p className="text-slate-600 text-sm mb-4">
            Your shop is ready. Start by adding products, then record your first sale.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/products" className="flex-1">
              <Button variant="outline" className="w-full">
                <Plus size={18} className="mr-2" />
                Add Products
              </Button>
            </Link>
            <Link to="/sales/new" className="flex-1">
              <Button className="w-full">
                <ShoppingCart size={18} className="mr-2" />
                Record a Sale
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        /* Products section when products exist */
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Your Products</h3>
            <Link to="/products" className="text-sm text-blue-600 font-medium hover:text-blue-700">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {products.map((product) => {
              const isLow = product.stockQuantity <= product.lowStockThreshold;
              return (
                <div
                  key={product._id}
                  className="border border-slate-200 rounded-xl p-4 hover:border-blue-200 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-sm font-semibold text-blue-600 mt-1">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    {isLow ? (
                      <Badge variant="danger">Low</Badge>
                    ) : (
                      <Badge variant="success">{product.stockQuantity}</Badge>
                    )}
                  </div>

                  <Button
                    size="sm"
                    className="w-full mt-3"
                    onClick={() => handleSell(product._id)}
                    disabled={product.stockQuantity < 1}
                  >
                    <ShoppingCart size={14} className="mr-1.5" />
                    Sell
                  </Button>
                </div>
              );
            })}
          </div>

          {products.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-6">No products found</p>
          )}
        </Card>
      )}
    </div>
  );
}
