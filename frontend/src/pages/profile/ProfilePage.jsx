// ============================================================
// pages/profile/ProfilePage.jsx
// ============================================================
import { useState, useEffect } from 'react';
import { User, BookOpen, GraduationCap, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '@services/user.service.js';
import useAuthStore from '@store/authStore.js';
import useUIStore from '@store/uiStore.js';
import Button from '@components/ui/Button.jsx';
import Input from '@components/ui/Input.jsx';
import Card from '@components/ui/Card.jsx';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { setPageTitle } = useUIStore();
  const [form, setForm] = useState({ name: '', university: '', major: '', yearOfStudy: '' });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setPageTitle('Profile');
    if (user) {
      setForm({ name: user.name || '', university: user.university || '', major: user.major || '', yearOfStudy: user.yearOfStudy || '' });
    }
  }, [user, setPageTitle]);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await userService.updateProfile(form);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container max-w-2xl space-y-6">
      {/* Avatar section */}
      <Card>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-brand-md flex-shrink-0">
            <span className="text-3xl font-bold text-white">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-white">{user?.name}</h2>
            <p className="text-white/50 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="badge-brand">
                {user?.role === 'admin' ? '👑 Admin' : '🎓 Student'}
              </span>
              {user?.isEmailVerified && <span className="badge-success">✓ Verified</span>}
            </div>
          </div>
        </div>
      </Card>

      {/* Edit profile */}
      <Card>
        <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
          <User size={18} className="text-brand-400" />
          Personal Information
        </h3>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full Name" type="text"
            leftIcon={<User size={16} />}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="University"
            leftIcon={<GraduationCap size={16} />}
            placeholder="e.g. Harvard University"
            value={form.university}
            onChange={(e) => setForm({ ...form, university: e.target.value })}
          />
          <Input
            label="Major / Field of Study"
            leftIcon={<BookOpen size={16} />}
            placeholder="e.g. Computer Science"
            value={form.major}
            onChange={(e) => setForm({ ...form, major: e.target.value })}
          />
          <div>
            <label className="text-sm font-medium text-white/70 block mb-1.5">Year of Study</label>
            <select
              className="input-field"
              value={form.yearOfStudy}
              onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
            >
              <option value="">Select year</option>
              {[1,2,3,4,5,6].map((y) => (
                <option key={y} value={y}>Year {y}</option>
              ))}
            </select>
          </div>
          <div className="pt-2">
            <Button type="submit" isLoading={isLoading} leftIcon={<Save size={16} />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Account info */}
      <Card>
        <h3 className="text-base font-semibold text-white mb-4">Account Details</h3>
        <div className="space-y-3">
          {[
            { label: 'Email', value: user?.email },
            { label: 'Account created', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-' },
            { label: 'Last login', value: user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : '-' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-surface-dark-border last:border-0">
              <span className="text-sm text-white/40">{label}</span>
              <span className="text-sm text-white">{value}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
