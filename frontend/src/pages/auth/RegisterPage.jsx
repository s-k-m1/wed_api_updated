import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { FormField } from "../../components/common/FormField";
import { Input } from "../../components/common/Input";
import { Btn } from "../../components/common/Btn";
import api from "../../services/api";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.password || !form.confirm) {
      toast.error("Please fill in all fields");
      return;
    }
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", { fullName: form.fullName, email: form.email, password: form.password });
      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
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

          <form onSubmit={handleSubmit} className="bg-card rounded-3xl shadow-xl p-8 border border-border">
            <h2 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "Playfair Display, serif" }}>Create Account</h2>
            <p className="text-muted-foreground text-sm mb-6">Join WedPlan Pro today</p>
            <div className="space-y-4">
              <FormField label="Full Name">
                <Input placeholder="Your full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </FormField>
              <FormField label="Email">
                <Input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </FormField>
              <FormField label="Password">
                <Input type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </FormField>
              <FormField label="Confirm Password">
                <Input type="password" placeholder="••••••••" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
              </FormField>
              <Btn variant="primary" className="w-full justify-center py-2.5" type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </Btn>
            </div>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Have account? <Link to="/login" className="text-primary hover:underline">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}


