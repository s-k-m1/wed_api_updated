import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { FormField } from "../../components/common/FormField";
import { Input } from "../../components/common/Input";
import { Btn } from "../../components/common/Btn";
import api from "../../services/api";
import { BOOK_CATEGORY_KEY } from "../../utils/constants";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [completedWeddings, setCompletedWeddings] = useState([]);

  useEffect(() => {
    api.get("/weddings/public/completed")
      .then((res) => setCompletedWeddings(res.data.data || []))
      .catch(() => setCompletedWeddings([]));
  }, []);

  const resumingBooking = typeof sessionStorage !== "undefined" && sessionStorage.getItem(BOOK_CATEGORY_KEY) !== null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const userData = await login(form.email, form.password);
      const roleLabel = { ADMIN: "Admin", PLANNER: "Planner", CLIENT: "Client" }[userData?.role] || "Member";
      toast.success(`Welcome back, ${userData?.fullName || "friend"}! You're signed in as ${roleLabel}.`);
      if (resumingBooking) {
        const cat = sessionStorage.getItem(BOOK_CATEGORY_KEY);
        toast.info(cat ? `Continue your ${cat} booking below.` : "Continue your booking below.");
        navigate("/");
        return;
      }
      navigate(userData?.role === "CLIENT" ? "/portal" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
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
          <div className="mt-12 space-y-4">
            {(completedWeddings.length > 0
              ? completedWeddings.map((w) => {
                  const label = w.couple
                    ? `${w.couple.groomName || ""} & ${w.couple.brideName || ""}`
                    : w.title;
                  const date = w.weddingDate
                    ? new Date(w.weddingDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                    : "";
                  return `${label} – ${date}`;
                })
              : ["Aarav & Sristi – Mar 2025", "Prabin & Anisha – Apr 2025", "Roshan & Nisha – May 2025"]
            ).map((label) => (
              <div key={label} className="bg-white/20 rounded-2xl px-5 py-3 text-sm backdrop-blur-sm text-left">
                <Heart size={12} fill="white" className="inline mr-2" />{label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 lg:hidden">
            <Heart size={36} className="mx-auto text-primary mb-2" fill="#B76E79" />
            <h1 className="text-2xl font-bold text-primary" style={{ fontFamily: "Playfair Display, serif" }}>WedPlan Pro</h1>
          </div>

          <form onSubmit={handleSubmit} className="bg-card rounded-3xl shadow-xl p-8 border border-border">
            <h2 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "Playfair Display, serif" }}>Welcome Back</h2>
            <p className="text-muted-foreground text-sm mb-6">Sign in to your account</p>
            <div className="space-y-4">
              <FormField label="Email">
                <Input type="email" placeholder="planner@wedplan.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </FormField>
              <FormField label="Password">
                <Input type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </FormField>
              <div className="flex justify-between items-center text-sm">
                <label className="flex items-center gap-2 cursor-pointer text-muted-foreground font-normal">
                  <input type="checkbox" className="accent-primary" /> Remember me
                </label>
                <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
              </div>
              <Btn variant="primary" className="w-full justify-center py-2.5" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Btn>
            </div>
            <p className="text-center text-sm text-muted-foreground mt-4">
              No account? <Link to="/register" className="text-primary hover:underline">Register</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}


