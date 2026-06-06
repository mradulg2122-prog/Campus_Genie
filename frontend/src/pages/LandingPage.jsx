// ============================================================
// pages/LandingPage.jsx — Public marketing landing page
// ============================================================
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, Camera, Calendar, FileText, Sparkles, ArrowRight, GraduationCap } from 'lucide-react';

const features = [
  { icon: Camera,   title: 'AI OCR Scanner',    desc: 'Snap your handwritten notes — Gemini Vision extracts every word instantly.',     color: 'from-violet-500 to-purple-600' },
  { icon: Bot,      title: 'AI Study Assistant', desc: 'Ask questions, get explanations, and understand any concept at your pace.',        color: 'from-cyan-500 to-blue-600' },
  { icon: Calendar, title: 'Smart Planner',      desc: 'AI generates personalized study schedules based on your goals and deadlines.',    color: 'from-emerald-500 to-teal-600' },
  { icon: FileText, title: 'Intelligent Notes',  desc: 'Organize, tag, and search all your notes — powered by AI summaries.',            color: 'from-orange-500 to-amber-600' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-dark text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-brand rounded-xl flex items-center justify-center shadow-brand-sm">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="text-xl font-display font-bold">CampusGenie</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-white/60 hover:text-white text-sm font-medium transition-colors px-4 py-2">
            Log in
          </Link>
          <Link to="/register" className="btn-brand text-sm py-2.5 px-5">
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 pt-20 pb-28 max-w-4xl mx-auto relative">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-medium mb-6">
            <Sparkles size={14} />
            Powered by Gemini 2.0 Flash Vision
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black mb-6 leading-tight">
            Your AI{' '}
            <span className="text-gradient animate-gradient bg-gradient-to-r from-brand-400 via-accent-400 to-brand-400">
              Academic
            </span>
            <br />Operating System
          </h1>

          <p className="text-white/60 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Scan notes with AI, chat with your personal tutor, plan your studies smarter,
            and never fall behind again.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                className="btn-brand text-base px-8 py-4 rounded-2xl gap-3"
              >
                Start Free Today <ArrowRight size={20} />
              </motion.button>
            </Link>
            <Link to="/login" className="btn-ghost text-base px-8 py-4 rounded-2xl">
              Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-6 pb-24 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
            Everything you need to excel
          </h2>
          <p className="text-white/50 max-w-xl mx-auto">
            One platform. Every tool your academic journey needs. Powered by cutting-edge AI.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="glass-card p-6"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg`}>
                <f.icon size={22} className="text-white" />
              </div>
              <h3 className="font-display font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24 max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card-elevated p-12 rounded-3xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-card pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-3xl font-display font-bold mb-4">Ready to study smarter?</h2>
            <p className="text-white/50 mb-8">Join thousands of students already using CampusGenie.</p>
            <Link to="/register">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="btn-brand text-lg px-10 py-4 rounded-2xl">
                Get Started — It&apos;s Free
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 border-t border-surface-dark-border text-white/30 text-sm">
        © {new Date().getFullYear()} CampusGenie. Built with ❤️ for students everywhere.
      </footer>
    </div>
  );
}
