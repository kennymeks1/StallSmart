import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  Crown,
  LogOut,
  X,
  ClipboardList,
} from "lucide-react";
import { cn } from "../../lib/utils";
import Badge from "../ui/Badge";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Package },
  { name: "New Sale", href: "/sales/new", icon: ShoppingCart },
  { name: "Sales Register", href: "/sales/register", icon: ClipboardList },
  { name: "Credit Book", href: "/credit", icon: Users },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, logout, isPremium } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <aside className="h-full w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="flex items-center justify-between px-6 h-16 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">StallSmart</h1>
            <p className="text-xs text-slate-500">Vendor OS</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="px-4 py-4 border-b border-slate-100">
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-sm font-medium text-slate-900 truncate">
            {user?.shopName || user?.name}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {isPremium ? (
              <Badge variant="primary">
                <Crown size={12} className="mr-1" />
                Premium
              </Badge>
            ) : (
              <Badge variant="default">Free Plan</Badge>
            )}
            {user?.role === "staff" && <Badge variant="default">Staff</Badge>}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={handleNavClick}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )
            }
          >
            <item.icon size={20} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {!isPremium && user?.role === "admin" && (
        <div className="p-4 border-t border-slate-200">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Crown size={18} />
              <span className="font-semibold text-sm">Go Premium</span>
            </div>
            <p className="text-xs text-blue-100 mb-3">
              Unlimited products, 2 staff accounts & advanced reports
            </p>
            <button
              onClick={() => {
                navigate("/settings");
                handleNavClick();
              }}
              className="w-full bg-white text-blue-700 text-sm font-medium py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      )}

      <div className="p-3 border-t border-slate-200">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <LogOut size={20} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
