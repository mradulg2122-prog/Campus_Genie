// ============================================================
// pages/auth/RegisterPage.jsx
// ============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '@store/authStore.js';
import Input from '@components/ui/Input.jsx';
import Button from '@components/ui/Button.jsx';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', university: '',
  });
  const [errors, setErrors] = useState({});
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const { confirmPassword: _, ...data } = form;
      await register(data);
      toast.success('Account created! Welcome to CampusGenie 🎓');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-white mb-2">Create account</h2>
        <p className="text-white/50">Start your AI academic journey today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full name" type="text" placeholder="John Doe"
          leftIcon={<User size={16} />}
          value={form.name} onChange={set('name')}
          error={errors.name} required
        />
        <Input
          label="University email" type="email" placeholder="you@university.edu"
          leftIcon={<Mail size={16} />}
          value={form.email} onChange={set('email')}
          error={errors.email} required
        />
        <Input
          label="University (optional)" type="text" placeholder="Harvard University"
          leftIcon={<BookOpen size={16} />}
          value={form.university} onChange={set('university')}
        />
        <Input
          label="Password" type="password" placeholder="Min. 8 characters"
          leftIcon={<Lock size={16} />}
          value={form.password} onChange={set('password')}
          error={errors.password} required
        />
        <Input
          label="Confirm password" type="password" placeholder="Repeat password"
          leftIcon={<Lock size={16} />}
          value={form.confirmPassword} onChange={set('confirmPassword')}
          error={errors.confirmPassword} required
        />

        <div className="pt-2">
          <Button type="submit" fullWidth isLoading={isLoading} size="lg">
            Create Free Account
          </Button>
        </div>
      </form>

      <p className="text-center text-white/40 text-sm mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
          Sign in
        </Link>
      </p>

      <p className="text-center text-white/20 text-xs mt-4">
        By signing up, you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
