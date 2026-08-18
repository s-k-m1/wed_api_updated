import { useState, useEffect } from "react";
import { Settings, Lock, Bell, Moon, Globe, DollarSign, Save } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Btn } from "../components/common/Btn";
import { authService } from "../services/authService";

const tabs = [
  { id: "general", label: "General", icon: Settings },
  { id: "security", label: "Security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [generalForm, setGeneralForm] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("wed_settings") || "{}");
    return {
      darkMode: document.documentElement.classList.contains("dark"),
      language: stored.language || "en",
      currency: stored.currency || "NPR",
      timezone: stored.timezone || "Asia/Kathmandu",
    };
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifForm, setNotifForm] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("wed_notif_prefs") || "{}");
    return {
      emailWeddings: true,
      emailRSVP: true,
      emailPayments: true,
      emailVendors: false,
      smsReminders: false,
      browserAlerts: true,
      ...stored,
    };
  });

  useEffect(() => {
    setFetching(false);
  }, []);

  const toggleDarkMode = () => {
    const newVal = !generalForm.darkMode;
    setGeneralForm({ ...generalForm, darkMode: newVal });
    document.documentElement.classList.toggle("dark", newVal);
    localStorage.setItem("theme", newVal ? "dark" : "light");
    toast.success(newVal ? "Dark mode enabled" : "Light mode enabled");
  };

  const saveGeneral = async () => {
    setSaving(true);
    try {
      localStorage.setItem("wed_settings", JSON.stringify({
        language: generalForm.language,
        currency: generalForm.currency,
        timezone: generalForm.timezone,
      }));
      toast.success("Settings saved!");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) { toast.error("Fill all fields"); return; }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error("Passwords do not match"); return; }
    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success("Password changed!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  const saveNotifications = async () => {
    setSaving(true);
    try {
      localStorage.setItem("wed_notif_prefs", JSON.stringify(notifForm));
      toast.success("Notification preferences saved!");
    } catch {
      toast.error("Failed to save notification preferences");
    } finally {
      setSaving(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-6 max-w-md">
            <div className="flex items-center justify-between py-3 px-4 bg-muted/40 rounded-xl">
              <div className="flex items-center gap-3">
                <Moon size={18} className="text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Dark Mode</p>
                  <p className="text-xs text-muted-foreground">Toggle dark theme</p>
                </div>
              </div>
              <button
                onClick={toggleDarkMode}
                className={`relative w-12 h-6 rounded-full transition-colors ${generalForm.darkMode ? "bg-primary" : "bg-muted"}`}
              >
                <div className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform ${generalForm.darkMode ? "translate-x-6" : "translate-x-0.5"}`} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Language"><Select value={generalForm.language} onChange={e => setGeneralForm({ ...generalForm, language: e.target.value })}>
                <option value="en">English</option><option value="np">Nepali</option>
              </Select></FormField>
              <FormField label="Currency"><Select value={generalForm.currency} onChange={e => setGeneralForm({ ...generalForm, currency: e.target.value })}>
                <option value="NPR">NPR (Nepali Rupee)</option><option value="USD">USD (US Dollar)</option>
              </Select></FormField>
            </div>
            <FormField label="Timezone"><Select value={generalForm.timezone} onChange={e => setGeneralForm({ ...generalForm, timezone: e.target.value })}>
              <option value="Asia/Kathmandu">Kathmandu (NPT)</option><option value="Asia/Kolkata">Kolkata (IST)</option>
            </Select></FormField>
            <Btn variant="primary" onClick={saveGeneral} disabled={saving}><Save size={14} /> {saving ? "Saving..." : "Save Settings"}</Btn>
          </div>
        );
      case "security":
        return (
          <div className="space-y-4 max-w-md">
            <FormField label="Current Password"><Input type="password" placeholder="••••••••" value={passwordForm.currentPassword} onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} /></FormField>
            <FormField label="New Password"><Input type="password" placeholder="••••••••" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} /></FormField>
            <FormField label="Confirm New Password"><Input type="password" placeholder="••••••••" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} /></FormField>
            <Btn variant="primary" onClick={changePassword} disabled={saving}><Lock size={14} /> {saving ? "Updating..." : "Change Password"}</Btn>
          </div>
        );
      case "notifications":
        return (
          <div className="space-y-4 max-w-lg">
            <h4 className="text-sm font-semibold text-foreground">Email Notifications</h4>
            <div className="space-y-3">
              {[
                { key: "emailWeddings", label: "Wedding updates" },
                { key: "emailRSVP", label: "RSVP responses" },
                { key: "emailPayments", label: "Payment reminders" },
                { key: "emailVendors", label: "Vendor updates" },
              ].map(item => (
                <label key={item.key} className="flex items-center justify-between py-2 px-4 bg-muted/40 rounded-xl">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={notifForm[item.key]}
                    onChange={e => setNotifForm({ ...notifForm, [item.key]: e.target.checked })}
                    className="accent-primary"
                  />
                </label>
              ))}
            </div>
            <h4 className="text-sm font-semibold text-foreground pt-2">Other Notifications</h4>
            <div className="space-y-3">
              {[
                { key: "smsReminders", label: "SMS reminders" },
                { key: "browserAlerts", label: "Browser alerts" },
              ].map(item => (
                <label key={item.key} className="flex items-center justify-between py-2 px-4 bg-muted/40 rounded-xl">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={notifForm[item.key]}
                    onChange={e => setNotifForm({ ...notifForm, [item.key]: e.target.checked })}
                    className="accent-primary"
                  />
                </label>
              ))}
            </div>
            <Btn variant="primary" onClick={saveNotifications} disabled={saving} className="mt-2"><Save size={14} /> {saving ? "Saving..." : "Save Preferences"}</Btn>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <PageHeader title="Settings" sub="Configure your application preferences" />

      <div className="bg-card rounded-2xl border border-border shadow-sm">
        <div className="flex border-b border-border overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === tab.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <tab.icon size={15} />
              {tab.label}
              {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
            </button>
          ))}
        </div>
        <div className="p-6">{renderTabContent()}</div>
      </div>
    </div>
  );
}
