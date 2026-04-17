import React from "react";
import { useGetDashboard } from "@workspace/api-client-react";
import { Activity, Home, Heart, CreditCard, Bell, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const { data, isLoading } = useGetDashboard();

  if (isLoading) {
    return <div className="animate-pulse space-y-8 w-full"><div className="h-64 bg-white/5 rounded-3xl w-full"></div></div>;
  }

  const stats = data?.stats || { totalBookings: 0, totalFavorites: 0, totalProperties: 0 };
  const user = data?.user;

  return (
    <div className="w-full flex flex-col gap-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gradient">لوحة التحكم</h1>
          <p className="text-muted-foreground">نظرة عامة على نشاطك في Asmarat Nest</p>
        </div>
        <div className="hidden md:flex gap-2">
          <span className="px-3 py-1 rounded-full bg-secondary/20 text-secondary border border-secondary/30 font-medium text-sm">
            باقة: {user?.plan || "أساسية"}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[40px] group-hover:bg-primary/20 transition-colors"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
              <Activity className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-primary">{stats.totalBookings}</span>
          </div>
          <div className="font-bold text-lg">الحجوزات</div>
          <div className="text-sm text-muted-foreground">إجمالي الحجوزات النشطة والسابقة</div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-[40px] group-hover:bg-secondary/20 transition-colors"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center text-secondary">
              <Home className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-secondary">{stats.totalProperties}</span>
          </div>
          <div className="font-bold text-lg">العقارات</div>
          <div className="text-sm text-muted-foreground">عقاراتك المعروضة للإيجار</div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-[40px] group-hover:bg-accent/20 transition-colors"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent">
              <Heart className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-accent">{stats.totalFavorites}</span>
          </div>
          <div className="font-bold text-lg">المفضلة</div>
          <div className="text-sm text-muted-foreground">العقارات المحفوظة</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notifications (Mock) */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col h-full">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            أحدث الإشعارات
          </h2>
          <div className="space-y-4 flex-1">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="bg-background/40 p-4 rounded-2xl border border-white/5 flex gap-4 items-start">
                <div className="w-2 h-2 mt-2 rounded-full bg-primary shrink-0"></div>
                <div>
                  <div className="font-bold text-sm mb-1">تم تأكيد حجزك بنجاح</div>
                  <div className="text-xs text-muted-foreground leading-relaxed">
                    تم تأكيد الحجز لعقار "شقة فاخرة بالمعادي" للفترة من 12 مايو إلى 15 مايو.
                  </div>
                  <div className="text-xs text-primary mt-2">منذ ساعتين</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions & Tips */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col h-full">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-secondary" />
            نصائح وإحصائيات سريعة
          </h2>
          
          <div className="bg-secondary/10 border border-secondary/20 p-5 rounded-2xl mb-6">
            <h3 className="font-bold text-secondary mb-2">أكمل ملفك الشخصي</h3>
            <p className="text-sm text-foreground/80">
              إكمال بياناتك يزيد من فرص قبول طلبات الحجز الخاصة بك من قبل الملاك بنسبة 40%.
            </p>
          </div>

          <div className="space-y-3">
             <div className="flex justify-between items-center p-4 bg-background/30 rounded-xl border border-white/5">
                <div className="text-sm font-bold">الرصيد المتاح</div>
                <div className="font-bold text-primary">0.00 ج.م</div>
             </div>
             <div className="flex justify-between items-center p-4 bg-background/30 rounded-xl border border-white/5">
                <div className="text-sm font-bold">نقاط المكافآت</div>
                <div className="font-bold text-secondary">150 نقطة</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}