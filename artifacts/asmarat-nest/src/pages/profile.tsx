import React from "react";
import { useGetDashboard, useListBookings, useListFavorites } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/property-card";
import { User, Calendar, Heart, Activity } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProfilePage() {
  const { data: dashboard, isLoading: isLoadingDash } = useGetDashboard();
  const { data: bookings, isLoading: isLoadingBookings } = useListBookings();
  const { data: favorites, isLoading: isLoadingFavs } = useListFavorites();

  if (isLoadingDash) {
    return <div className="animate-pulse space-y-8 w-full"><div className="h-64 bg-white/5 rounded-3xl w-full"></div></div>;
  }

  const user = dashboard?.user;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8">
      {/* Profile Header */}
      <div className="glass-panel p-8 md:p-12 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center gap-8 text-center md:text-right">
        <div className="absolute top-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-[80px] -z-10"></div>
        
        <div className="w-32 h-32 rounded-full bg-gradient-premium flex items-center justify-center text-white text-5xl font-bold shadow-[0_0_30px_rgba(139,92,246,0.5)]">
          {user?.name?.charAt(0) || <User />}
        </div>
        
        <div className="flex-1">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{user?.name}</h1>
          <p className="text-muted-foreground text-lg mb-4">{user?.email}</p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            <span className="px-4 py-1.5 rounded-full bg-primary/20 text-primary border border-primary/30 font-medium">
              {user?.role === "student" ? "طالب" : user?.role === "owner" ? "مالك عقار" : "مستأجر"}
            </span>
            <span className="px-4 py-1.5 rounded-full bg-secondary/20 text-secondary border border-secondary/30 font-medium">
              الباقة: {user?.plan || "أساسية"}
            </span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="w-full justify-start h-14 bg-background/50 border border-white/5 rounded-2xl mb-8 p-1">
          <TabsTrigger value="bookings" className="data-[state=active]:bg-white/10 rounded-xl h-full px-6">
            <Calendar className="w-4 h-4 ml-2" /> حجوزاتي
          </TabsTrigger>
          <TabsTrigger value="favorites" className="data-[state=active]:bg-white/10 rounded-xl h-full px-6">
            <Heart className="w-4 h-4 ml-2" /> المفضلة
          </TabsTrigger>
          <TabsTrigger value="quiz" className="data-[state=active]:bg-white/10 rounded-xl h-full px-6">
            <Activity className="w-4 h-4 ml-2" /> نتائج الاختبار
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="mt-0">
          {isLoadingBookings ? (
             <div className="h-40 bg-white/5 rounded-2xl animate-pulse"></div>
          ) : bookings?.bookings && bookings.bookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookings.bookings.map(booking => (
                <div key={booking.id} className="glass-panel p-6 rounded-2xl">
                  <h3 className="font-bold text-lg mb-2">{booking.title || `حجز عقار #${booking.property_id}`}</h3>
                  <div className="text-sm text-muted-foreground mb-4">
                    من: {new Date(booking.start_date).toLocaleDateString("ar-EG")} <br />
                    إلى: {new Date(booking.end_date).toLocaleDateString("ar-EG")}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gradient text-xl">{booking.total_price} ج.م</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
                      {booking.status === 'confirmed' ? 'مؤكد' : 'قيد المراجعة'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-background/50 rounded-2xl border border-white/5">لا توجد حجوزات سابقة.</div>
          )}
        </TabsContent>

        <TabsContent value="favorites" className="mt-0">
          {isLoadingFavs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : favorites?.favorites && favorites.favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.favorites.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-background/50 rounded-2xl border border-white/5">لا توجد عقارات في المفضلة.</div>
          )}
        </TabsContent>

        <TabsContent value="quiz" className="mt-0">
          {dashboard?.history && dashboard.history.length > 0 ? (
            <div className="space-y-4">
              {dashboard.history.map(result => (
                <div key={result.id} className="glass-panel p-6 rounded-2xl border border-white/5">
                  <div className="font-bold text-xl text-primary mb-2">{result.recommendation}</div>
                  <div className="text-muted-foreground text-sm flex gap-4">
                    <span>الهدف: {result.purpose || "-"}</span>
                    <span>الخصوصية: {result.privacy || "-"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-background/50 rounded-2xl border border-white/5">لم تقم بإجراء الاختبار بعد.</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}