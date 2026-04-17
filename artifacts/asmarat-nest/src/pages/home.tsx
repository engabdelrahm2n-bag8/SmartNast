import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Sparkles, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [city, setCity] = useState("");
  
  const { data, isLoading } = useListProperties({ sort: "rating" }, { query: { enabled: true } });
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append("q", searchQuery);
    if (city) params.append("city", city);
    setLocation(`/search?${params.toString()}`);
  };

  return (
    <div className="flex flex-col gap-12 w-full">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden min-h-[500px] flex items-center justify-center p-6 md:p-12 mt-4">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=2070" 
            alt="Luxury Interior" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
        </div>
        
        <div className="relative z-10 w-full max-w-3xl mr-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-primary/20 text-primary border border-primary/30 text-sm font-medium mb-4 backdrop-blur-sm">
              مرحباً بك في المستقبل
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
              سكن ذكي، <br />
              <span className="text-gradient">لحياة عصرية</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl">
              اكتشف أرقى المساكن في مصر، مصممة خصيصاً لتناسب أسلوب حياتك. من استوديوهات الطلاب إلى الفلل الفاخرة.
            </p>
            
            {/* Search Bar */}
            <div className="glass-panel p-2 rounded-2xl md:rounded-full shadow-2xl border-white/10 w-full">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2 w-full">
                <div className="flex-1 relative">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input 
                    placeholder="ابحث عن اسم العقار، وصف..." 
                    className="w-full bg-transparent border-none shadow-none pl-4 pr-12 h-12 focus-visible:ring-0 text-base"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="hidden md:block w-px h-8 bg-white/10 my-auto"></div>
                <div className="flex-1 relative">
                  <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input 
                    placeholder="المدينة (القاهرة، الجيزة...)" 
                    className="w-full bg-transparent border-none shadow-none pl-4 pr-12 h-12 focus-visible:ring-0 text-base"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="rounded-xl md:rounded-full px-8 bg-gradient-premium text-white font-bold h-12 hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] transition-all">
                  ابحث الآن
                </Button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="flex flex-col gap-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-secondary" />
              أماكن مميزة
            </h2>
            <p className="text-muted-foreground">أفضل العقارات تقييماً في Asmarat Nest</p>
          </div>
          <Link href="/search" className="text-primary flex items-center gap-1 hover:underline text-sm font-medium">
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="glass-panel h-[320px] rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : data?.properties && data.properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.properties.slice(0, 8).map((property, idx) => (
              <motion.div 
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
              >
                <PropertyCard property={property} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass-panel p-12 rounded-2xl text-center flex flex-col items-center justify-center">
            <Home className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">لا توجد عقارات حالياً</h3>
            <p className="text-muted-foreground">قم بإضافة عقارات جديدة لتظهر هنا.</p>
          </div>
        )}
      </section>
      
      {/* Quiz Call to Action */}
      <section className="glass-panel rounded-3xl overflow-hidden relative min-h-[300px] flex items-center p-8 md:p-12">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-primary/20 via-secondary/10 to-transparent"></div>
        <div className="relative z-10 w-full md:w-1/2">
          <h2 className="text-3xl font-bold mb-4">محتار تختار؟</h2>
          <p className="text-lg text-foreground/80 mb-8">
            جرب خوارزميتنا الذكية. أجب عن 5 أسئلة بسيطة وسنقوم بترشيح أفضل نوع سكن يناسب ميزانيتك وأسلوب حياتك.
          </p>
          <Link href="/quiz">
            <Button size="lg" className="rounded-xl bg-white text-primary hover:bg-white/90 font-bold px-8 shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all">
              ابدأ الاختبار الذكي
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}