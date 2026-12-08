import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { ShoppingCart, ArrowLeft, Mail } from "lucide-react";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { toast } from "sonner";
import api from "../lib/api";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
});

// type FormData = z.infer<typeof schema>;
type FormData = {
  shopName: string;
  name: string;
  email: string;
  phone: string;
  password: string;
};

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await api.post("/auth/forgot-password", { email: data.email });
      setSent(true);
      toast.success("Check your email for the reset link");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
            <ShoppingCart className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Forgot Password</h1>
          <p className="text-slate-500 mt-1">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="mx-auto w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center">
                <Mail className="text-emerald-600" size={28} />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Check your email
              </h3>
              <p className="text-sm text-slate-600">
                If an account exists with that email, we've sent a password
                reset link. The link expires in 15 minutes.
              </p>
              {/* <p className="text-xs text-slate-400">
                (In development, check your backend terminal for the reset link if email isn't configured)
              </p> */}
              <Link to="/login">
                <Button variant="outline" className="w-full mt-4">
                  <ArrowLeft size={16} className="mr-2" />
                  Back to Login
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register("email")}
              />
              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={isSubmitting}
              >
                Send Reset Link
              </Button>
              <Link
                to="/login"
                className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-700"
              >
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
