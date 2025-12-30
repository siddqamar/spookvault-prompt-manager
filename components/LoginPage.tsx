import React, { useState } from 'react';
import { Skull, Ghost, Lock, Mail, ArrowRight, Eye, EyeOff, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { supabase } from '../supabaseClient';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        // If email confirmation is off, this logs them in automatically.
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      setErrorMsg(error.message || 'The spirits refused your request.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-950 to-black p-4 overflow-hidden relative font-inter text-gray-100">
      
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[20%] w-64 h-64 bg-purple-600/10 rounded-full blur-[80px] animate-pulse-slow"></div>
        <div className="absolute bottom-[20%] right-[10%] w-80 h-80 bg-orange-600/10 rounded-full blur-[100px] animate-pulse-slow delay-700"></div>
        <Ghost className="absolute top-20 right-20 text-white/5 w-24 h-24 animate-float" />
        <Ghost className="absolute bottom-40 left-10 text-white/5 w-16 h-16 animate-float delay-1000" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-gray-900/60 backdrop-blur-xl border border-purple-500/30 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
          
          {/* Header */}
          <div className="p-8 text-center border-b border-white/5 bg-black/20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-red-600 mb-4 shadow-[0_0_20px_rgba(234,88,12,0.4)] animate-pulse-slow">
              <Skull className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-creepster text-transparent bg-clip-text bg-gradient-to-br from-orange-400 to-purple-400 drop-shadow-sm mb-2">
              SpookVault
            </h1>
            <p className="text-gray-400 text-sm tracking-wide">
              {isSignUp ? 'Join the eternal coven...' : 'Enter the graveyard of ideas...'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            
            {errorMsg && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-400 uppercase tracking-wider ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-orange-500 transition-colors" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-gray-700 rounded-xl py-3 pl-10 pr-4 text-gray-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
                  placeholder="witch@coven.com"
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-400 uppercase tracking-wider ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-orange-500 transition-colors" />
                <input 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-gray-700 rounded-xl py-3 pl-10 pr-12 text-gray-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
                  placeholder="••••••••"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full group relative overflow-hidden bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <span className="relative flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <Ghost className="w-5 h-5 animate-bounce" />
                    {isSignUp ? 'Signing Pact...' : 'Summoning...'}
                  </>
                ) : (
                  <>
                    {isSignUp ? 'Create Account' : 'Enter Vault'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Footer */}
          <div className="p-4 text-center bg-black/20 border-t border-white/5">
            <p className="text-gray-500 text-xs">
              {isSignUp ? "Already part of the coven?" : "Don't have a soul?"}{' '}
              <button 
                onClick={() => setIsSignUp(!isSignUp)} 
                className="text-orange-400 hover:text-orange-300 transition-colors font-bold inline-flex items-center gap-1"
              >
                {isSignUp ? (
                  <>
                    <LogIn className="w-3 h-3" /> Login here
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3 h-3" /> Sign a pact
                  </>
                )}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;