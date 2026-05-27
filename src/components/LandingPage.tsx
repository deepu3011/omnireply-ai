import { motion } from 'motion/react';
import { 
  Bot, 
  MessageSquare, 
  Sparkles, 
  Share2, 
  CheckCircle, 
  FileText, 
  Zap, 
  ArrowRight, 
  Shield, 
  TrendingUp, 
  Users, 
  Instagram, 
  Facebook, 
  Maximize2 
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onEnterDashboard: () => void;
  isLoggedIn: boolean;
}

export default function LandingPage({ onGetStarted, onEnterDashboard, isLoggedIn }: LandingPageProps) {
  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-indigo-500 selection:text-white font-sans overflow-x-hidden">
      {/* Sleek Header Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={onGetStarted}>
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/20">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <span className="font-sans font-bold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              OmniReply <span className="text-indigo-400 font-semibold text-base px-1.5 py-0.5 bg-indigo-500/10 rounded-md border border-indigo-500/20 ml-1">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#workflow" className="hover:text-white transition">How it Works</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
            <a href="#testimonials" className="hover:text-white transition">Reviews</a>
          </nav>

          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <button 
                onClick={onEnterDashboard}
                className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 cursor-pointer"
              >
                <span>Console Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button 
                  onClick={onGetStarted}
                  className="text-slate-400 hover:text-white transition text-sm font-medium cursor-pointer"
                >
                  Sign In
                </button>
                <button 
                  onClick={onGetStarted}
                  className="px-4.5 py-2.1 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-medium text-sm rounded-xl transition cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 pt-20 pb-32 max-w-7xl mx-auto text-center overflow-hidden">
        {/* Glow Spheres */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <div className="inline-flex items-center space-x-2.5 bg-slate-900 border border-slate-800 text-slate-300 px-4 py-1.5 rounded-full text-xs font-medium tracking-wide mb-8 shadow-inner">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>AI-Powered Multi-Channel Customer Support Platform</span>
          </div>

          <h1 className="font-sans font-extrabold text-5xl md:text-7xl tracking-tight text-white mb-6 leading-none max-w-5xl mx-auto">
            Supercharge support. <br/>
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
              Auto-reply instantly with AI.
            </span>
          </h1>

          <p className="text-slate-400 md:text-xl max-w-3xl mx-auto font-normal leading-relaxed mb-10">
            OmniReply AI centralizes customer messages from WhatsApp, Instagram, Facebook, and Web Chat. 
            Generate custom context-aware support replies with Gemini AI and auto-capture high-converting leads on autopilot.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={onGetStarted}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-base rounded-xl transition shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/30 cursor-pointer"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <button 
              onClick={onEnterDashboard}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-base rounded-xl transition cursor-pointer"
            >
              Interactive Demo Workspace
            </button>
          </div>

          {/* Social Proof Channels Mockup */}
          <div className="mt-16 flex items-center justify-center gap-8 md:gap-12 text-slate-500 text-sm">
            <span>Unified Channels:</span>
            <div className="flex items-center space-x-6 text-slate-400 text-xl font-semibold">
              <span className="flex items-center gap-1.5"><Bot className="h-4 w-4 text-emerald-400" /> WhatsApp</span>
              <span className="flex items-center gap-1.5"><Instagram className="h-4 w-4 text-pink-400" /> Instagram</span>
              <span className="flex items-center gap-1.5"><Facebook className="h-4 w-4 text-blue-400" /> Facebook</span>
              <span className="flex items-center gap-1.5"><MessageSquare className="h-4 w-4 text-indigo-400" /> Live Chat</span>
            </div>
          </div>
        </motion.div>

        {/* Dashboard Preview Image Placeholder */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-20 relative bg-slate-900/50 p-3 rounded-2xl border border-slate-800/80 shadow-2xl shadow-indigo-500/5 backdrop-blur-sm max-w-5xl mx-auto cursor-pointer group"
          onClick={onEnterDashboard}
        >
          <div className="absolute top-4 right-4 bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-md text-xs font-semibold flex items-center space-x-1.5 border border-indigo-500/30">
            <Maximize2 className="h-3 w-3" />
            <span>Launch Sandbox Preview</span>
          </div>
          <div className="aspect-[16/9] w-full rounded-xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex flex-col justify-between border border-slate-800 overflow-hidden relative text-left">
            {/* Mock Dashboard Graphics */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-2">
                <div className="w-3.5 h-3.5 rounded-full bg-red-400/80" />
                <div className="w-3.5 h-3.5 rounded-full bg-yellow-400/80" />
                <div className="w-3.5 h-3.5 rounded-full bg-green-400/80" />
                <span className="text-slate-500 text-xs font-mono ml-4">omnireply-dash://v1.0.0</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-32 h-5 bg-slate-800 rounded-lg animate-pulse" />
                <div className="w-16 h-5 bg-slate-800 rounded-lg" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 my-6 grow">
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 flex flex-col justify-between">
                <span className="text-slate-500 text-xs">Total Funnel Leads</span>
                <span className="text-2xl font-bold font-sans text-white">1,482</span>
                <span className="text-emerald-400 text-xs flex items-center gap-1">↑ 24% monthly spike</span>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 flex flex-col justify-between">
                <span className="text-slate-500 text-xs">AI Auto-Responses</span>
                <span className="text-2xl font-bold text-indigo-400">920+ replies</span>
                <span className="text-slate-400 text-xs">98.2% accuracy scale</span>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/50 flex flex-col justify-between">
                <span className="text-slate-500 text-xs">Omnichannel Conversion</span>
                <span className="text-2xl font-bold text-emerald-400">18.4%</span>
                <span className="text-slate-400 text-xs">vs 4.2% industry standard</span>
              </div>
            </div>

            <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Bot className="h-5 w-5 animate-bounce" />
                </div>
                <div>
                  <div className="text-xs text-indigo-300 font-semibold">Gemini 3.5-Flash Active Auto-reply</div>
                  <div className="text-xs text-slate-400">"Sure Sarah, our plans start at $29/mo..."</div>
                </div>
              </div>
              <div className="h-6 w-20 bg-slate-800 rounded" />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature Section */}
      <section id="features" className="py-24 border-t border-slate-900 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-2">Omnichannel Mastery</h2>
          <h2 className="font-sans font-extrabold text-3xl md:text-5xl text-white tracking-tight">
            Automate conversations. Build relationships.
          </h2>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto mt-4">
            A flexible business pipeline with custom triggers, intelligent AI reply buttons, and powerful lead generation triggers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 hover:border-slate-800/80 transition duration-300 backdrop-blur-sm relative group">
            <div className="p-3 bg-indigo-500/10 rounded-xl w-fit text-indigo-400 mb-6 group-hover:scale-115 transition duration-300">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="font-sans font-bold text-xl text-white mb-2">Unified SaaS Support Inbox</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Consolidate customer tickets from WhatsApp, Facebook, Instagram, and web. No more toggling tabs to close conversations.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 hover:border-slate-800/80 transition duration-300 backdrop-blur-sm relative group">
            <div className="p-3 bg-violet-500/10 rounded-xl w-fit text-violet-400 mb-6 group-hover:scale-115 transition duration-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-sans font-bold text-xl text-white mb-2">Gemini AI Auto replies</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Generate fully customized support responses with the Gemini API to address clients' pricing, details, or support concerns.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 hover:border-slate-800/80 transition duration-300 backdrop-blur-sm relative group">
            <div className="p-3 bg-emerald-500/10 rounded-xl w-fit text-emerald-400 mb-6 group-hover:scale-115 transition duration-300">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="font-sans font-bold text-xl text-white mb-2">Integrated Pipeline CRM</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Move promising clients through Statuses: New, Interested, Follow-up, and Converted. Keep detailed history log files.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 hover:border-slate-800/80 transition duration-300 backdrop-blur-sm relative group">
            <div className="p-3 bg-pink-500/10 rounded-xl w-fit text-pink-400 mb-6 group-hover:scale-115 transition duration-300">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-sans font-bold text-xl text-white mb-2">Custom Automation Rules</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Program triggers! E.g. when customer mentions "pricing", automatically run pricing template responses instantaneously.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 hover:border-slate-800/80 transition duration-300 backdrop-blur-sm relative group">
            <div className="p-3 bg-amber-500/10 rounded-xl w-fit text-amber-400 mb-6 group-hover:scale-115 transition duration-300">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-sans font-bold text-xl text-white mb-2">Workflow Assignee Portal</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Establish online/away team limits and allocate ticket counters. Build highly responsive team alignment flows.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 hover:border-slate-800/80 transition duration-300 backdrop-blur-sm relative group">
            <div className="p-3 bg-blue-500/10 rounded-xl w-fit text-blue-400 mb-6 group-hover:scale-115 transition duration-300">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-sans font-bold text-xl text-white mb-2">Secure API Guarding</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Provide dynamic personal Gemini keys in settings. All operations are kept strictly server-side, protecting sensitive values.
            </p>
          </div>
        </div>
      </section>

      {/* Step workflow Section */}
      <section id="workflow" className="py-24 border-t border-slate-900 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-2">Workflow Step-by-Step</h2>
            <h2 className="font-sans font-extrabold text-3xl md:text-5xl text-white tracking-tight">
              Simple setup. Autonomous rewards.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Step 1 */}
            <div className="relative">
              <div className="mb-4 text-xs font-mono font-bold text-indigo-500 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded w-fit">
                01 . STAGE
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Connect Channels</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Choose WhatsApp, Instagram, or Live Chat sources. Setup takes less than 30 seconds to configure.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="mb-4 text-xs font-mono font-bold text-violet-500 bg-violet-500/10 border border-violet-500/20 px-3 py-1 rounded w-fit">
                02 . STAGE
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Define Auto Rules</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Add target keywords like "discount" or "hours" to execute immediate auto replies, routing prospects.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="mb-4 text-xs font-mono font-bold text-pink-500 bg-pink-500/10 border border-pink-500/20 px-3 py-1 rounded w-fit">
                03 . STAGE
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Trigger Gemini AI</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                When complex queries land, click 'Generate AI Reply' to construct custom professional responses with Gemini prompt guidance.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative">
              <div className="mb-4 text-xs font-mono font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded w-fit">
                04 . STAGE
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Close & Convert</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Log captured emails and phones inside Leads CRM, assign priorities, and convert leads into high lifetime-value customers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section id="pricing" className="py-24 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-2">Simple Transparent Tiering</h2>
            <h3 className="font-sans font-extrabold text-3xl md:text-5xl text-white tracking-tight">
              Scale plans as your pipeline grows.
            </h3>
            <p className="text-slate-400 mt-4 max-w-lg mx-auto">
              Choose the perfect tier suitable for your small business support needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Tier 1 */}
            <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 flex flex-col justify-between relative">
              <div>
                <span className="text-sm text-slate-400 font-medium">Starter Core</span>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-extrabold tracking-tight text-white">$29</span>
                  <span className="text-slate-400 text-sm ml-2">/ month</span>
                </div>
                <p className="text-slate-400 text-sm mt-4">Great for individual store owners launching basic auto replies.</p>
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> 1 Simulated Channel</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> 5 Basic Automation Rules</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Standard Leads CRM logs</li>
                  <li className="flex items-center gap-2 text-slate-500"><Shield className="h-4 w-4" /> Gemini AI button disabled</li>
                </ul>
              </div>
              <button onClick={onGetStarted} className="mt-8 w-full py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-white font-medium text-sm rounded-xl transition cursor-pointer">
                Select Starter
              </button>
            </div>

            {/* Tier 2 (Popular) */}
            <div className="bg-slate-900 p-8 rounded-2xl border-2 border-indigo-500 flex flex-col justify-between relative shadow-xl shadow-indigo-500/5">
              <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-full">
                Most Popular
              </div>
              <div>
                <span className="text-sm text-indigo-300 font-semibold">Professional Automator</span>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-extrabold tracking-tight text-white">$79</span>
                  <span className="text-slate-400 text-sm ml-2">/ month</span>
                </div>
                <p className="text-slate-400 text-sm mt-4">Perfect for expanding businesses managing multiple active social channels.</p>
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> WhatsApp, IG & Live Chat</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Unlimited Automation Triggers</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Gemini AI Auto reply Active</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Full CRM Details Modal + Tagging</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Real-time team allocation updates</li>
                </ul>
              </div>
              <button onClick={onGetStarted} className="mt-8 w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-indigo-500/20 cursor-pointer">
                Upgrade to Professional
              </button>
            </div>

            {/* Tier 3 */}
            <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 flex flex-col justify-between relative">
              <div>
                <span className="text-sm text-slate-400 font-medium">Enterprise Suite</span>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-extrabold tracking-tight text-white">$199</span>
                  <span className="text-slate-400 text-sm ml-2">/ month</span>
                </div>
                <p className="text-slate-400 text-sm mt-4">Best for large sales organizations demands dedicated performance SLA.</p>
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Infinite CRM pipeline profiles</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Dedicated model prompt engineering</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Webhook trigger dispatch server-side</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-indigo-400" /> Custom branding & VIP support SLA</li>
                </ul>
              </div>
              <button onClick={onGetStarted} className="mt-8 w-full py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-white font-medium text-sm rounded-xl transition cursor-pointer">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 border-t border-slate-900 bg-slate-950/50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-2">Client Testimonials</h2>
            <h3 className="font-sans font-extrabold text-3xl text-white tracking-tight">
              Highly trusted by growth-focused builders.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 relative">
              <span className="text-5xl text-indigo-500/20 absolute top-4 left-4 font-serif">“</span>
              <p className="text-slate-300 text-base leading-relaxed relative z-10 font-normal">
                Connecting OmniReply AI to our Instagram handle has cut support request backlogs by half. The Gemini AI suggestions build tailored product responses on-the-fly, allowing a single agent to handle what used to take four!
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-indigo-400 text-sm">
                  KH
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Kyle Henderson</div>
                  <div className="text-xs text-slate-500">Founder, Loom & Stitch E-commerce</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/30 p-8 rounded-2xl border border-slate-900 relative">
              <span className="text-5xl text-indigo-500/20 absolute top-4 left-4 font-serif">“</span>
              <p className="text-slate-300 text-base leading-relaxed relative z-10 font-normal">
                Setting up custom keyword automation rules is extraordinarily painless. Triggers like 'pricing' handle basic inquiries instantly, leaving only actual sales opportunities in our inbox. Our conversion rate rose from 4% to 18%!
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-indigo-400 text-sm">
                  SM
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Sofia Martinez</div>
                  <div className="text-xs text-slate-500">COO, SaaS Creative Labs</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-slate-900 bg-gradient-to-t from-slate-950 via-slate-900 to-slate-950 text-center px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-sans font-extrabold text-4xl md:text-5xl text-white mb-6 tracking-tight leading-none">
            Ready to automate your social funnel?
          </h2>
          <p className="text-slate-400 text-base md:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            Register your OmniReply AI account today. Configure your custom Gemini key or play around inside our dynamic mock console.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <button 
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm rounded-xl transition cursor-pointer shadow-lg shadow-indigo-500/20"
            >
              Sign Up For Free Trial
            </button>
            <button 
              onClick={onEnterDashboard}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-sm rounded-xl transition cursor-pointer"
            >
              Access Demo Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Elegant minimalist Footer */}
      <footer className="border-t border-slate-900 px-6 py-12 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-slate-500 text-xs gap-6">
        <div className="flex items-center space-x-2">
          <Bot className="h-4 w-4 text-indigo-400" />
          <span className="font-bold text-slate-300">OmniReply AI</span>
          <span>© 2026. All rights secured.</span>
        </div>
        <div className="flex space-x-6 text-slate-400 hover:text-white">
          <a href="#features" className="hover:text-white transition">Terms of Service</a>
          <a href="#pricing" className="hover:text-white transition">Privacy Guideline</a>
          <a href="#workflow" className="hover:text-white transition">Security Compliance</a>
        </div>
      </footer>
    </div>
  );
}
