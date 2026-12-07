import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  UserPlus,
} from "lucide-react";
import { Card } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import Modal from "../components/ui/Modal";
import { formatCurrency } from "../lib/utils";
import { toast } from "sonner";
import api from "../lib/api";

interface Product {
  _id: string;
  name: string;
  unit: string;
  price: number;
  stockQuantity: number;
}

interface Customer {
  _id: string;
  name: string;
  phone?: string;
  totalCredit: number;
}

interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
  stockQuantity: number;
}

export default function NewSale() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentType, setPaymentType] = useState<"cash" | "credit">("cash");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, custRes] = await Promise.all([
          api.get("/products"),
          api.get("/customers"),
        ]);
        setProducts(prodRes.data);
        setCustomers(custRes.data);
      } catch {
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const addToCart = (product: Product) => {
    const existing = cart.find((item) => item.productId === product._id);
    if (existing) {
      if (existing.quantity >= product.stockQuantity) {
        toast.error("Not enough stock");
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === product._id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.unitPrice,
              }
            : item,
        ),
      );
    } else {
      if (product.stockQuantity < 1) {
        toast.error("Out of stock");
        return;
      }
      setCart((prev) => [
        ...prev,
        {
          productId: product._id,
          productName: product.name,
          quantity: 1,
          unit: product.unit || "piece",
          unitPrice: product.price,
          subtotal: product.price,
          stockQuantity: product.stockQuantity,
        },
      ]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            if (newQty > item.stockQuantity) {
              toast.error("Not enough stock");
              return item;
            }
            if (newQty < 1) return item;
            return {
              ...item,
              quantity: newQty,
              subtotal: newQty * item.unitPrice,
            };
          }
          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const total = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      toast.error("Add at least one product");
      return;
    }
    if (paymentType === "credit" && !selectedCustomer && !newCustomerName) {
      toast.error("Please select or add a customer for credit sales");
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentType,
      };

      // if (paymentType === 'credit') {
      //   if (selectedCustomer) {
      //     payload.customerId = selectedCustomer._id;
      //   } else {
      //     payload.customerName = newCustomerName;
      //     payload.customerPhone = newCustomerPhone;
      //   }
      // }

      if (paymentType === "credit") {
        if (selectedCustomer && selectedCustomer._id !== "new") {
          payload.customerId = selectedCustomer._id;
        } else {
          payload.customerName = selectedCustomer?.name || newCustomerName;
          payload.customerPhone = selectedCustomer?.phone || newCustomerPhone;
        }
      }

      await api.post("/sales", payload);
      toast.success(`Sale of ${formatCurrency(total)} recorded successfully!`);
      setCart([]);
      setSelectedCustomer(null);
      setPaymentType("cash");
      setNewCustomerName("");
      setNewCustomerPhone("");

      // Refresh products (stock updated)
      const prodRes = await api.get("/products");
      setProducts(prodRes.data);
      const custRes = await api.get("/customers");
      setCustomers(custRes.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to record sale");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCustomerInline = () => {
    if (!newCustomerName.trim()) {
      toast.error("Customer name is required");
      return;
    }
    setSelectedCustomer({
      _id: "new",
      name: newCustomerName,
      phone: newCustomerPhone,
      totalCredit: 0,
    });
    setIsCustomerModalOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">New Sale</h1>
        <p className="text-slate-500 mt-1">
          Record a cash or credit sale quickly
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Product Selection */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search products to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {filteredProducts.map((product) => (
              <button
                key={product._id}
                onClick={() => addToCart(product)}
                disabled={product.stockQuantity < 1}
                className="text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <p className="text-sm font-medium text-slate-900 truncate">
                  {product.name}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-sm font-semibold text-blue-600">
                    {formatCurrency(product.price)} / {product.unit || "piece"}
                  </p>
                  <Badge
                    variant={product.stockQuantity < 5 ? "danger" : "default"}
                  >
                    {product.stockQuantity} {product.unit || "piece"} left
                  </Badge>
                </div>
              </button>
            ))}
            {filteredProducts.length === 0 && (
              <p className="text-slate-500 text-sm col-span-2 text-center py-8">
                No products found. Add products first.
              </p>
            )}
          </div>
        </div>

        {/* Cart */}
        <div className="lg:col-span-2">
          <Card className="sticky top-6">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingCart size={20} className="text-blue-600" />
              <h2 className="text-lg font-semibold text-slate-900">
                Current Sale
              </h2>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-10">
                <ShoppingCart
                  className="mx-auto text-slate-300 mb-3"
                  size={40}
                />
                <p className="text-slate-500 text-sm">
                  No items yet. Add products from the left.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.unitPrice)} / {item.unit} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, -1)}
                        className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Minus size={14} />
                      </button>
                      {/* <span className="text-sm font-medium w-6 text-center">
                        {item.quantity}
                      </span> */}
                      <span className="text-sm font-medium min-w-12 text-center">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, 1)}
                        className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 w-20 text-right">
                      {formatCurrency(item.subtotal)}
                    </p>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-200 pt-4 mt-4 space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">
                  Payment Type
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setPaymentType("cash");
                      setSelectedCustomer(null);
                    }}
                    className={`py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                      paymentType === "cash"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Cash
                  </button>
                  <button
                    onClick={() => setPaymentType("credit")}
                    className={`py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                      paymentType === "credit"
                        ? "bg-amber-50 border-amber-500 text-amber-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Credit
                  </button>
                </div>
              </div>

              {paymentType === "credit" && (
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">
                    Customer
                  </p>
                  {selectedCustomer ? (
                    <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {selectedCustomer.name}
                        </p>
                        {selectedCustomer.phone && (
                          <p className="text-xs text-slate-500">
                            {selectedCustomer.phone}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => setSelectedCustomer(null)}
                        className="text-xs text-blue-600 font-medium"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => {
                          const cust = customers.find(
                            (c) => c._id === e.target.value,
                          );
                          if (cust) setSelectedCustomer(cust);
                        }}
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Select existing customer
                        </option>
                        {customers.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}{" "}
                            {c.totalCredit > 0
                              ? `(Owes ${formatCurrency(c.totalCredit)})`
                              : ""}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setIsCustomerModalOpen(true)}
                      >
                        <UserPlus size={16} className="mr-2" />
                        Add New Customer
                      </Button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-base font-medium text-slate-700">
                  Total
                </span>
                <span className="text-2xl font-bold text-slate-900">
                  {formatCurrency(total)}
                </span>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={handleCompleteSale}
                disabled={cart.length === 0}
                loading={submitting}
              >
                Complete Sale
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        title="Add New Customer"
      >
        <div className="space-y-4">
          <Input
            label="Customer Name"
            placeholder="e.g. Mrs. Adeola"
            value={newCustomerName}
            onChange={(e) => setNewCustomerName(e.target.value)}
          />
          <Input
            label="Phone (optional)"
            placeholder="0803 000 0000"
            value={newCustomerPhone}
            onChange={(e) => setNewCustomerPhone(e.target.value)}
          />
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setIsCustomerModalOpen(false)}
            >
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddCustomerInline}>
              Add Customer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
