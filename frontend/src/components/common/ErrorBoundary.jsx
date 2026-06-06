import React from 'react';
import { AlertTriangle, RefreshCw, LogOut } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('ErrorBoundary caught an uncaught exception:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetState = () => {
    try {
      localStorage.removeItem('campusgenie-auth');
      localStorage.removeItem('campusgenie-ui');
      // Clear all items in local storage if necessary
      localStorage.clear();
      window.location.href = '/login';
    } catch {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const isDev = import.meta.env.MODE === 'development';

      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#0f0d1a] px-4 py-8 select-none">
          {/* Ambient Glows */}
          <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="w-full max-w-xl glass-card border-red-500/25 p-8 relative overflow-hidden z-10 shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-500 via-purple-600 to-red-500" />
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-400 mb-6">
                <AlertTriangle size={36} className="animate-pulse" />
              </div>

              <h1 className="font-display font-bold text-2xl text-white tracking-wide mb-3">
                Something went wrong
              </h1>

              <p className="text-white/60 text-sm max-w-md mb-8 leading-relaxed">
                An unexpected error occurred in CampusGenie. The application was shielded from crashing completely.
              </p>

              {isDev && this.state.error && (
                <div className="w-full bg-black/40 border border-white/5 rounded-xl p-4 mb-8 text-left overflow-auto max-h-[200px] font-mono text-xs text-red-300 scrollbar-hide">
                  <p className="font-semibold text-white mb-2">{this.state.error.toString()}</p>
                  {this.state.errorInfo && (
                    <pre className="whitespace-pre-wrap opacity-80">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                <button
                  onClick={this.handleReload}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 shadow-md transition-all duration-200 hover:shadow-purple-500/25 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <RefreshCw size={16} />
                  Reload Application
                </button>
                <button
                  onClick={this.handleResetState}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all duration-200"
                >
                  <LogOut size={16} />
                  Wipe Data & Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
