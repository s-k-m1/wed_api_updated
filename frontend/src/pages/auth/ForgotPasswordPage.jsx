import { useState } from "react";
import { Link } from "react-router";
import { Heart, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { FormField } from "../../components/common/FormField";
import { Input } from "../../components/common/Input";
import { Btn } from "../../components/common/Btn";

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email");
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
      toast.success("Reset link sent to your email!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #B76E79 0%, #D4A5AD 50%, #E8B4BC 100%)" }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative text-white text-center">
          <Heart size={48} className="mx-auto mb-4 opacity-90" fill="white" />
          <h1 className="text-4xl font-bold mb-3" style={{ fontFamily: "Playfair Display, serif" }}>WedPlan Pro</h1>
          <p className="text-white/80 text-lg">Your Complete Wedding Management Solution</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 lg:hidden">
            <Heart size={36} className="mx-auto text-primary mb-2" fill="#B76E79" />
            <h1 className="text-2xl font-bold text-primary" style={{ fontFamily: "Playfair Display, serif" }}>WedPlan Pro</h1>
          </div>

          {sent ? (
            <div className="bg-card rounded-3xl shadow-xl p-8 border border-border text-center">
              <h2 className="text-2xl font-bold text-foreground mb-3" style={{ fontFamily: "Playfair Display, serif" }}>Check Your Email</h2>
              <p className="text-muted-foreground text-sm mb-6">We've sent a password reset link to <strong>{email}</strong></p>
              <Link to="/login">
                <Btn variant="primary" className="w-full justify-center py-2.5"><ChevronLeft size={14} /> Back to Login</Btn>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-card rounded-3xl shadow-xl p-8 border border-border">
              <h2 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "Playfair Display, serif" }}>Reset Password</h2>
              <p className="text-muted-foreground text-sm mb-6">Enter your email to receive a reset link</p>
              <div className="space-y-4">
                <FormField label="Email">
                  <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </FormField>
                <Btn variant="primary" className="w-full justify-center py-2.5" type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </Btn>
                <Link to="/login">
                  <Btn variant="ghost" className="w-full justify-center" type="button"><ChevronLeft size={14} /> Back to Login</Btn>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

