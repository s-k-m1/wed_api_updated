import { useState } from "react";
import { useNavigate } from "react-router";
import { User, Lock, Settings, Camera, Save } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Btn } from "../components/common/Btn";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { roleBadge, roleLabel } from "../config/rbac";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "password", label: "Password", icon: Lock },
  { id: "preferences", label: "Preferences", icon: Settings },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [prefsForm, setPrefsForm] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("wedplan_prefs") || "{}");
    return {
      language: stored.language || "en",
      timezone: stored.timezone || "Asia/Kathmandu",
      emailNotifications: stored.emailNotifications ?? true,
      smsNotifications: stored.smsNotifications ?? false,
    };
  });

  const updateProfile = async () => {
    if (!profileForm.fullName) { toast.error("Name is required"); return; }
    setSaving(true);
    try {
      const res = await authService.updateProfile(profileForm);
      updateUser(res.data.data);
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile");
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

  const savePreferences = () => {
    localStorage.setItem("wedplan_prefs", JSON.stringify(prefsForm));
    toast.success("Preferences saved!");
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-6 mb-6">
              <div className="relative">
                <div className="size-20 rounded-2xl bg-secondary flex items-center justify-center">
                  <User size={32} className="text-primary" />
                </div>
                <button className="absolute -bottom-1 -right-1 size-7 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
                  <Camera size={12} />
                </button>
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-lg">{user?.fullName || "User"}</h3>
                <p className="text-sm text-muted-foreground">{user?.email || "user@wedplan.com"}</p>
                {user?.role && (() => {
                  const b = roleBadge(user.role);
                  return <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded ${b.class}`}>{roleLabel(user.role)}</span>;
                })()}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Name"><Input placeholder="Your name" value={profileForm.fullName} onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })} /></FormField>
              <FormField label="Email"><Input type="email" placeholder="email@example.com" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} /></FormField>
              <FormField label="Phone"><Input placeholder="98XXXXXXXX" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} /></FormField>
              <FormField label="Bio"><Input placeholder="Short bio" value={profileForm.bio} onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })} /></FormField>
            </div>
            <Btn variant="primary" onClick={updateProfile} disabled={saving}><Save size={14} /> {saving ? "Saving..." : "Save Changes"}</Btn>
          </div>
        );
      case "password":
        return (
          <div className="space-y-4 max-w-md">
            <FormField label="Current Password"><Input type="password" placeholder="••••••••" value={passwordForm.currentPassword} onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} /></FormField>
            <FormField label="New Password"><Input type="password" placeholder="••••••••" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} /></FormField>
            <FormField label="Confirm New Password"><Input type="password" placeholder="••••••••" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} /></FormField>
            <Btn variant="primary" onClick={changePassword} disabled={saving}><Lock size={14} /> {saving ? "Updating..." : "Change Password"}</Btn>
          </div>
        );
      case "preferences":
        return (
          <div className="space-y-4 max-w-md">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Language"><Select value={prefsForm.language} onChange={e => setPrefsForm({ ...prefsForm, language: e.target.value })}>
                <option value="en">English</option><option value="np">Nepali</option>
              </Select></FormField>
              <FormField label="Timezone"><Select value={prefsForm.timezone} onChange={e => setPrefsForm({ ...prefsForm, timezone: e.target.value })}>
                <option value="Asia/Kathmandu">Kathmandu (NPT)</option><option value="Asia/Kolkata">Kolkata (IST)</option>
              </Select></FormField>
            </div>
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-medium text-foreground">Notifications</h4>
              <label className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Email notifications</span>
                <input type="checkbox" checked={prefsForm.emailNotifications} onChange={e => setPrefsForm({ ...prefsForm, emailNotifications: e.target.checked })} className="accent-primary" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">SMS notifications</span>
                <input type="checkbox" checked={prefsForm.smsNotifications} onChange={e => setPrefsForm({ ...prefsForm, smsNotifications: e.target.checked })} className="accent-primary" />
              </label>
            </div>
            <Btn variant="primary" onClick={savePreferences}><Save size={14} /> Save Preferences</Btn>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <PageHeader title="My Profile" sub="Manage your account" />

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
