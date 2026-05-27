import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSaaS } from './SaaSContext';
import { 
  Bot, 
  Mail, 
  Lock, 
  User, 
  Building2, 
  ArrowLeft, 
  Sparkles, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

interface AuthPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot_password';

export default function AuthPage({ onSuccess, onBackToHome }: AuthPageProps) {
  const { logIn, signUp, resetPassword, signInWithGoogle } = useSaaS();
  const [mode, setMode] = useState<AuthMode>('signin');
  
  // Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  
  // States
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      setSuccessMsg("Google Authentication successful! Logging you in...");
      setTimeout(() => {
        onSuccess();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during Google Sign-In.");
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setCompany('');
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    clearForm();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        if (!email || !password) throw new Error("Please fill in all credentials.");
        await logIn(email, password);
        onSuccess();
      } else if (mode === 'signup') {
        if (!email || !password || !name || !company) {
          throw new Error("Please complete all registration fields.");
        }
        if (password.length < 6) {
          throw new Error("Password must contain at least 6 characters.");
        }
        await signUp(email, password, name, company);
        setSuccessMsg("Account successfully registered! Logging you in...");
        setTimeout(() => {
          onSuccess();
        }, 1200);
      } else if (mode === 'forgot_password') {
        if (!email) throw new Error("Please specify your email credentials.");
        await resetPassword(email);
        setSuccessMsg("Password reset email transmitted! Check your spam folder if missing.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during auth.");
    } finally {
      setLoading(false);
    }
  };

  // Skip Login / Play with Demo account instantly
  const handleGuestDemo = () => {
    onSuccess();
  };

  return (
    <div className="bg-slate-950 font-sans text-slate-100 min-h-screen relative flex items-center justify-center p-4 overflow-hidden select-none">
      {/* Visual background decoratios */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Header Branding */}
        <div 
          onClick={onBackToHome}
          className="flex items-center justify-center space-x-2.5 mb-8 cursor-pointer group"
        >
          <div className="p-2 bg-indigo-500 rounded-xl shadow-lg">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white group-hover:text-indigo-300 transition duration-300">
            OmniReply AI
          </span>
        </div>

        {/* Core Glassmorphic auth card */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
          
          <div className="mb-6 flex items-center justify-between">
            <button 
              onClick={onBackToHome}
              className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back Home</span>
            </button>
            <span className="text-xs font-semibold text-indigo-400 px-2 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/20">
              SaaS Sandbox v1.0
            </span>
          </div>

          <h2 className="font-sans font-extrabold text-2xl text-white mb-2 tracking-tight">
            {mode === 'signin' && "Welcome back"}
            {mode === 'signup' && "Create your workspace"}
            {mode === 'forgot_password' && "Recover workspace"}
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            {mode === 'signin' && "Auto-reply to leads instantly."}
            {mode === 'signup' && "Register in seconds to enable Firestore CRM integration."}
            {mode === 'forgot_password' && "Enter credentials to dispatch verification codes."}
          </p>

          <AnimatePresence mode="wait">
            <motion.form 
              key={mode}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleFormSubmit}
              className="space-y-4"
            >
              {/* Notifications Alert Panel */}
              {errorMsg && (
                <div id="auth-alert-error" className="flex flex-col space-y-2 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-xs text-left animate-shake">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="font-medium">{errorMsg}</span>
                  </div>
                  {errorMsg.includes('operation-not-allowed') && (
                    <div className="mt-1 pt-1.5 border-t border-red-500/10 text-slate-300 text-[11px] leading-relaxed">
                      <p className="font-bold text-indigo-300">💡 Why is this happening?</p>
                      Email/Password login is currently disabled in your Firebase console. To fix it:
                      <ol className="list-decimal list-inside ml-1 mt-1 space-y-1 text-slate-400">
                        <li>Visit your <a href="https://console.firebase.google.com/project/noble-theater-q8gvj/authentication/providers" target="_blank" rel="noopener noreferrer" className="text-indigo-400 underline font-semibold hover:text-indigo-300">Firebase Auth Console</a></li>
                        <li>Click <strong>Add new provider</strong></li>
                        <li>Select <strong>Email/Password</strong> and enable both toggles</li>
                      </ol>
                      <p className="mt-2 text-slate-300">Or simply click <strong>Continue with Google</strong> below which is enabled out-of-the-box!</p>
                    </div>
                  )}
                  {errorMsg.includes('popup-blocked') && (
                    <div className="mt-1.5 pt-2 border-t border-red-500/10 text-slate-300 text-[11px] leading-relaxed space-y-2">
                      <p className="font-bold text-indigo-300">💡 Sandbox Popup Blocked</p>
                      <p>The AI Studio preview runs inside an <code>&lt;iframe&gt;</code> sandbox, which standard web browsers automatically block from opening Google Sign-In popups.</p>
                      <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800 space-y-1.5">
                        <span className="font-bold text-slate-200">🚀 Guaranteed Fix:</span>
                        <p className="text-slate-400 text-[10.5px]">Open the application in a dedicated native tab to authorize login seamlessly.</p>
                        <a 
                          href={window.location.href} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center space-x-1.5 text-indigo-400 hover:text-indigo-300 font-bold underline mt-1"
                        >
                          <span>Open Workspace in New Tab</span>
                          <span>↗</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {successMsg && (
                <div id="auth-alert-success" className="flex items-start space-x-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300 text-xs text-left">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Dynamic Inputs depending on tabs */}
              {mode === 'signup' && (
                <>
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-semibold text-slate-400">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input 
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="text-xs font-semibold text-slate-400">Business Name</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input 
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Apex Retail Corp"
                        className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1 text-left">
                <label className="text-xs font-semibold text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {mode !== 'forgot_password' && (
                <div className="space-y-1 text-left">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-400">Password</label>
                    {mode === 'signin' && (
                      <button 
                        type="button" 
                        onClick={() => handleModeChange('forgot_password')}
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Submission Button */}
              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-indigo-500/15 cursor-pointer mt-6"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>
                      {mode === 'signin' && "Authorize Context"}
                      {mode === 'signup' && "Provision Free Sandbox"}
                      {mode === 'forgot_password' && "Send Reset Link"}
                    </span>
                  </>
                )}
              </button>

              {/* Google Sign In Option */}
              <div className="flex items-center my-4">
                <div className="flex-1 border-t border-slate-800/60" />
                <span className="px-3 text-[10px] text-slate-500 font-bold uppercase tracking-wider">or continue with</span>
                <div className="flex-1 border-t border-slate-800/60" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 rounded-xl text-slate-200 hover:text-white transition font-semibold text-xs flex items-center justify-center space-x-2 cursor-pointer shadow-sm"
              >
                <div className="w-4 h-4 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 font-black text-[10px]">G</div>
                <span>Continue with Google</span>
              </button>

              {/* Guest / Sandbox Hackathon bypass */}
              <div className="pt-2 border-t border-slate-800/60 mt-4">
                <button
                  type="button"
                  onClick={handleGuestDemo}
                  className="w-full py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-300 hover:text-white transition font-medium text-xs flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>Skip, Use Simulated Demo Workspace</span>
                  <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 font-semibold rounded text-[10px] uppercase">Instant</span>
                </button>
              </div>
            </motion.form>
          </AnimatePresence>

          {/* Bottom toggle */}
          <div className="mt-6 text-center text-xs text-slate-400">
            {mode === 'signin' && (
              <p>
                Don't have a startup workspace yet?{" "}
                <button 
                  onClick={() => handleModeChange('signup')}
                  className="font-bold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                >
                  Create free workspace
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p>
                Already have an registered workspace?{" "}
                <button 
                  onClick={() => handleModeChange('signin')}
                  className="font-bold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            )}
            {mode === 'forgot_password' && (
              <p>
                Recalled your password?{" "}
                <button 
                  onClick={() => handleModeChange('signin')}
                  className="font-bold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                >
                  Return to Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
