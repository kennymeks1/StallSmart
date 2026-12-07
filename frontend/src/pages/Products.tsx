import { useState, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, Package } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import Modal, { UpgradeModal } from "../components/ui/Modal";
import { formatCurrency } from "../lib/utils";
import { toast } from "sonner";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

const PRODUCT_UNITS = [
  "piece",
  "pack",
  "carton",
  "bottle",
  "bag",
  "kg",
  "litre",
  "dozen",
  "paint",
  "other",
] as const;

type ProductUnit = (typeof PRODUCT_UNITS)[number];

interface Product {
  _id: string;
  name: string;
  price: number;
  unit: ProductUnit;
  stockQuantity: number;
  lowStockThreshold: number;
}

const productSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  price: z.coerce.number().min(0, "Price must be 0 or more"),
  unit: z.enum(PRODUCT_UNITS).default("piece"),
  stockQuantity: z.coerce.number().min(0).default(0),
  lowStockThreshold: z.coerce.number().min(0).default(5),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function Products() {
  const { isAdmin, isPremium } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
  });

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const openAddModal = () => {
    if (!isAdmin) {
      toast.error("Only the shop owner can add products");
      return;
    }
    setEditingProduct(null);
    reset({
      name: "",
      price: 0,
      unit: "piece",
      stockQuantity: 0,
      lowStockThreshold: 5,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    if (!isAdmin) {
      toast.error("Only the shop owner can edit products");
      return;
    }
    setEditingProduct(product);
    reset({
      name: product.name,
      price: product.price,
      unit: product.unit || "piece",
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, data);
        toast.success("Product updated");
      } else {
        await api.post("/products", data);
        toast.success("Product added");
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      const code = err.response?.data?.code;
      if (code === "PRODUCT_LIMIT_REACHED") {
        setIsModalOpen(false);
        setIsUpgradeOpen(true);
      } else {
        toast.error(err.response?.data?.message || "Something went wrong");
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      toast.error("Only the shop owner can delete products");
      return;
    }
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete");
    }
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-slate-500 mt-1">
            {products.length} products
            {!isPremium && isAdmin && (
              <span className="text-slate-400"> (Free plan limit: 40)</span>
            )}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openAddModal}>
            <Plus size={18} className="mr-2" />
            Add Product
          </Button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={18}
        />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">
                  Product
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">
                  Price
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">
                  Stock
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase px-6 py-3">
                  Status
                </th>
                {isAdmin && (
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase px-6 py-3">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Package
                      className="mx-auto text-slate-300 mb-3"
                      size={40}
                    />
                    <p className="text-slate-500">
                      No products yet. Add your first product!
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const isLow =
                    product.stockQuantity <= product.lowStockThreshold;
                  return (
                    <tr key={product._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {product.name}
                      </td>
                      {/* <td className="px-6 py-4 text-sm">
                        {formatCurrency(product.price)}
                      </td> */}
                      {/* <td className="px-6 py-4 text-sm">
                        {product.stockQuantity}
                      </td> */}
                      <td className="px-6 py-4 text-sm">
                        {formatCurrency(product.price)} /{" "}
                        {product.unit || "piece"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {product.stockQuantity} {product.unit || "piece"}
                      </td>
                      <td className="px-6 py-4">
                        {isLow ? (
                          <Badge variant="danger">Low Stock</Badge>
                        ) : (
                          <Badge variant="success">In Stock</Badge>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditModal(product)}
                              className="p-2 text-slate-400 hover:text-blue-600 rounded-lg"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(product._id)}
                              className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? "Edit Product" : "Add Product"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Product Name"
            error={errors.name?.message}
            {...register("name")}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Unit of Measurement
            </label>

            <select
              {...register("unit")}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit.charAt(0).toUpperCase() + unit.slice(1)}
                </option>
              ))}
            </select>

            {errors.unit && (
              <p className="text-sm text-red-500 mt-1">{errors.unit.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price (₦)"
              type="number"
              error={errors.price?.message}
              {...register("price")}
            />
            <Input
              label="Stock Quantity"
              type="number"
              error={errors.stockQuantity?.message}
              {...register("stockQuantity")}
            />
          </div>
          <Input
            label="Low Stock Threshold"
            type="number"
            error={errors.lowStockThreshold?.message}
            {...register("lowStockThreshold")}
          />
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={isSubmitting}>
              {editingProduct ? "Update" : "Add Product"}
            </Button>
          </div>
        </form>
      </Modal>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Unlimited Products"
        description="You've reached the free plan limit of 40 products. Upgrade to Premium for unlimited products."
      />
    </div>
  );
}
