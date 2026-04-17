import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Home, Search, PlusCircle, User, MessageSquare, LogOut, HelpCircle, Users, Activity, Sparkles, LayoutDashboard, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row relative overflow-hidden">
      {/* Background glow effects */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-secondary/15 blur-[150px] animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-[40%] left-[20%] w-[30%] h-[30%] rounded-full bg-accent/15 blur-[100px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Vertical Sidebar */}
      <aside className="hidden md:flex flex-col w-20 glass-panel border-r-0 border-l border-white/10 sticky top-0 h-screen z-40 items-center py-6 gap-8">
        <Link href="/" className="w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-premium text-white font-bold shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:scale-105 transition-transform" title="Asmarat Nest">
          <Building2 className="w-6 h-6" />
        </Link>
        <div className="flex flex-col gap-6 w-full items-center">
          <NavItem href="/" icon={<Home />} isActive={location === "/"} />
          <NavItem href="/search" icon={<Search />} isActive={location === "/search"} />
          <NavItem href="/add" icon={<PlusCircle />} isActive={location === "/add"} />
          <NavItem href="/quiz" icon={<Activity />} isActive={location === "/quiz"} />
          <NavItem href="/community" icon={<Users />} isActive={location === "/community"} />
          {isAuthenticated && (
            <>
              <NavItem href="/dashboard" icon={<LayoutDashboard />} isActive={location === "/dashboard"} />
              <NavItem href="/profile" icon={<User />} isActive={location === "/profile"} />
            </>
          )}
        </div>
        <div className="mt-auto flex flex-col gap-6 w-full items-center">
          <NavItem href="/support" icon={<HelpCircle />} isActive={location === "/support"} />
          {isAuthenticated ? (
            <button onClick={handleLogout} className="w-12 h-12 flex items-center justify-center rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <Link href="/login" className="w-12 h-12 flex items-center justify-center rounded-xl text-primary hover:bg-primary/10 transition-all">
              <User className="w-5 h-5" />
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Navbar */}
      <nav className="md:hidden glass-panel border-b border-white/10 sticky top-0 z-50 px-4 py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-premium flex items-center justify-center shadow-[0_0_14px_rgba(59,130,246,0.5)] shrink-0">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <span className="gradient-text">Asmarat Nest</span>
        </Link>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 text-xs rounded-full bg-primary/20 text-primary border border-primary/30">مسجل</span>
              <button onClick={handleLogout} className="text-muted-foreground">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <Link href="/login" className="text-primary text-sm font-medium">تسجيل الدخول</Link>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 relative z-10">
        {/* Sticky Desktop Topbar (Optional, can be used for contextual actions or global search) */}
        <header className="hidden md:flex sticky top-0 z-30 h-16 items-center px-8 justify-between backdrop-blur-md bg-background/50 border-b border-white/5">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-premium flex items-center justify-center shadow-[0_0_18px_rgba(59,130,246,0.45)] shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold gradient-text tracking-tight">Asmarat Nest</h1>
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 text-sm rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">مستخدم مسجل</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 transition-colors">دخول</Link>
                <Link href="/register" className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-premium text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]">حساب جديد</Link>
              </div>
            )}
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col p-4 md:p-8 w-full max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-white/10 z-50 px-6 py-3 flex justify-between items-center pb-safe">
        <MobileNavItem href="/" icon={<Home />} isActive={location === "/"} />
        <MobileNavItem href="/search" icon={<Search />} isActive={location === "/search"} />
        <MobileNavItem href="/add" icon={<PlusCircle />} isActive={location === "/add"} />
        <MobileNavItem href="/quiz" icon={<Activity />} isActive={location === "/quiz"} />
        <MobileNavItem href={isAuthenticated ? "/profile" : "/login"} icon={<User />} isActive={location === "/profile"} />
      </div>

      {/* Fixed Chat Widget */}
      <div className="fixed bottom-6 left-6 z-50 hidden md:block">
        <button className="w-14 h-14 rounded-full bg-gradient-premium text-white flex items-center justify-center shadow-[0_8px_30px_rgba(139,92,246,0.6)] hover:scale-105 transition-transform">
          <MessageSquare className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

function NavItem({ href, icon, isActive }: { href: string; icon: React.ReactNode; isActive: boolean }) {
  return (
    <Link href={href} className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-300 relative group ${isActive ? 'bg-primary/20 text-primary shadow-[inset_0_0_20px_rgba(59,130,246,0.2)]' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}>
      {isActive && (
        <motion.div layoutId="active-nav-desktop" className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-l-full" />
      )}
      {icon}
    </Link>
  );
}

function MobileNavItem({ href, icon, isActive }: { href: string; icon: React.ReactNode; isActive: boolean }) {
  return (
    <Link href={href} className={`flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
      {icon}
      {isActive && <motion.div layoutId="active-nav-mobile" className="w-1 h-1 rounded-full bg-primary mt-1" />}
    </Link>
  );
}