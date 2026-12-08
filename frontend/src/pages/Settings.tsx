import { useState, useEffect } from "react";
import { Crown, Users, Lock } from "lucide-react";
import { Card, CardHeader, CardTitle } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import api from "../lib/api";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const staffSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Phone required"),
  password: z.string().min(6, "Min 6 characters"),
});

type StaffForm = z.infer<typeof staffSchema>;

export default function Settings() {
  const { user, isAdmin, isPremium, upgradePremium, refreshUser } = useAuth();
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [upgrading, setUpgrading] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffForm>({ resolver: zodResolver(staffSchema) });

  const fetchStaff = async () => {
    if (!isPremium || !isAdmin) return;
    try {
      const res = await api.get("/staff");
      setStaffList(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchStaff();
  }, [isPremium, isAdmin]);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      await upgradePremium();
      toast.success("Successfully upgraded to Premium! 🎉");
      setIsUpgradeOpen(false);
      await refreshUser();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Upgrade failed");
    } finally {
      setUpgrading(false);
    }
  };

  const onAddStaff = async (data: StaffForm) => {
    try {
      await api.post("/staff", data);
      toast.success("Staff member added successfully");
      setIsStaffModalOpen(false);
      reset();
      fetchStaff();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to add staff");
    }
  };

  const handleDeactivateStaff = async (staffId: string, staffName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${staffName}? They will no longer be able to log in or access the shop.`,
    );

    if (!confirmed) return;

    setDeactivatingId(staffId);

    try {
      await api.put(`/staff/${staffId}/deactivate`);

      toast.success(`${staffName} has been deactivated`);

      await fetchStaff();
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to deactivate staff member",
      );
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">
          Manage your account and subscription
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-slate-500">Shop Name</p>
            <p className="font-medium">{user?.shopName || "—"}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 capitalize">
              {user?.role || "—"}
            </p>
            {/* <p className="text-sm text-slate-500">{user?.role === "admin" ? "Owner" : "Staff"}</p> */}
            <p className="font-medium">{user?.name}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Email</p>
            <p className="font-medium">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Current Plan</p>
            <div className="mt-1">
              {isPremium ? (
                <Badge variant="primary">
                  <Crown size={12} className="mr-1" /> Premium
                </Badge>
              ) : (
                <Badge variant="default">Free Plan</Badge>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Subscription */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
          </CardHeader>

          {isPremium ? (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Crown className="text-blue-600" size={20} />
                <span className="font-semibold text-blue-900">
                  Premium Active
                </span>
              </div>
              <p className="text-sm text-blue-700">
                You have full access to all Premium features.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-5 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <Crown size={20} />
                  <span className="font-semibold">Upgrade to Premium</span>
                </div>
                <p className="text-sm text-blue-100 mb-4">
                  Unlimited products • Staff accounts • Advanced reports
                </p>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold">₦4,000</span>
                  <span className="text-blue-200">/month</span>
                </div>
                <Button
                  className="bg-white text-blue-700 hover:bg-blue-50"
                  onClick={() => setIsUpgradeOpen(true)}
                >
                  Subscribe Now
                </Button>
              </div>
            </div>
          )}

          {/* Pro Plan - Coming Soon */}
          <div className="mt-6 p-4 border border-slate-200 rounded-xl bg-slate-50 opacity-75">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">Pro Plan</p>
                <p className="text-sm text-slate-500">
                  For bigger supermarket owners
                </p>
                <p className="text-lg font-bold text-slate-700 mt-1">
                  Coming Soon
                </p>
              </div>
              <Button variant="outline" disabled>
                <Lock size={16} className="mr-2" />
                Not Available Yet
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Staff Management */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users size={18} />
              Staff Accounts
              {!isPremium && <Lock size={14} className="text-slate-400" />}
            </CardTitle>
          </CardHeader>

          {isPremium ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Premium allows up to <strong>2 staff</strong> accounts. (
                {staffList.length}/2 used)
              </p>
              <Button
                onClick={() => setIsStaffModalOpen(true)}
                disabled={staffList.length >= 2}
              >
                {staffList.length >= 2
                  ? "Staff Limit Reached"
                  : "Add Staff Member"}
              </Button>
              {staffList.length > 0 && (
                <div className="space-y-2">
                  {staffList.map((s) => (
                    <div
                      key={s._id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-sm">{s.name}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant="default">Staff</Badge>

                        <Button
                          size="sm"
                          variant="outline"
                          disabled={deactivatingId === s._id}
                          loading={deactivatingId === s._id}
                          onClick={() => handleDeactivateStaff(s._id, s.name)}
                        >
                          Deactivate
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <p className="text-sm text-slate-600 mb-3">
                Add up to 2 shop attendants who can record sales. Requires
                Premium.
              </p>
              <Button variant="outline" onClick={() => setIsUpgradeOpen(true)}>
                <Lock size={16} className="mr-2" />
                Upgrade to Add Staff
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Upgrade Modal with real action */}
      <Modal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        title="Upgrade to Premium"
      >
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Crown className="text-blue-600" size={28} />
          </div>
          <h3 className="text-xl font-semibold mb-2">Premium Plan</h3>
          <p className="text-slate-600 mb-2">₦4,000 / month</p>
          <p className="text-sm text-slate-500 mb-6">
            This is a demo payment. Clicking "Pay Now" will instantly grant you
            Premium access for 30 days.
          </p>
          <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left text-sm">
            <ul className="space-y-2">
              <li>✓ Unlimited products</li>
              <li>✓ Up to 2 staff accounts</li>
              <li>✓ Advanced reports & insights</li>
              <li>✓ Low stock alerts</li>
              <li>✓ Priority support</li>
            </ul>
          </div>
          <Button
            size="lg"
            className="w-full"
            onClick={handleUpgrade}
            loading={upgrading}
          >
            Pay Now – ₦4,000
          </Button>
          <Button
            variant="ghost"
            className="w-full mt-2"
            onClick={() => setIsUpgradeOpen(false)}
          >
            Cancel
          </Button>
        </div>
      </Modal>

      {/* Add Staff Modal */}
      <Modal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        title="Add Staff Member"
      >
        <form onSubmit={handleSubmit(onAddStaff)} className="space-y-4">
          <Input
            label="Full Name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Phone"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setIsStaffModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={isSubmitting}>
              Add Staff
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
