import { Heart, Users, Store, Wallet, CheckCircle, X, AlertCircle, TrendingUp, CreditCard, Star, UserCheck, UserX, Clock } from "lucide-react";

const icons = { Heart, Users, Store, Wallet, CheckCircle, X, AlertCircle, TrendingUp, CreditCard, Star, UserCheck, UserX, Clock };

function DynamicIcon({ icon, size }) {
  const Comp = icons[icon] || Heart;
  return <Comp size={size} className="text-white" />;
}

export function StatCard({ label, value, sub, icon, color, onClick, hint }) {
  const clickable = typeof onClick === "function";
  const Wrapper = clickable ? "button" : "div";
  return (
    <Wrapper
      type={clickable ? "button" : undefined}
      onClick={onClick}
      className={`bg-card rounded-2xl p-5 shadow-sm border border-border flex items-center gap-4 text-left w-full transition-all ${clickable ? "hover:shadow-md hover:border-primary/40 hover:-translate-y-0.5 cursor-pointer" : ""}`}
    >
      <div className={`p-3 rounded-xl ${color}`}>
        <DynamicIcon icon={icon} size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        {clickable && hint && <p className="text-[11px] text-primary mt-1 font-medium">{hint}</p>}
      </div>
    </Wrapper>
  );
}