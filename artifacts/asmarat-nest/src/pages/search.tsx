import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/property-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Filter, X } from "lucide-react";

export default function SearchPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [rooms, setRooms] = useState(searchParams.get("rooms") || "all");
  const [sort, setSort] = useState<any>(searchParams.get("sort") || "rating");
  const [showFilters, setShowFilters] = useState(false);

  // Sync state with URL params on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQ(params.get("q") || "");
    setCity(params.get("city") || "");
  }, [location]);

  const queryParams = {
    ...(q && { q }),
    ...(city && { city }),
    ...(minPrice && { minPrice: Number(minPrice) }),
    ...(maxPrice && { maxPrice: Number(maxPrice) }),
    ...(rooms && rooms !== "all" && { rooms: Number(rooms) }),
    ...(sort && { sort })
  };

  const { data, isLoading } = useListProperties(queryParams, { query: { enabled: true } });

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    // The query automatically refetches due to react-query taking the queryParams object
    // Updating the state variables triggers the refetch
  };

  const clearFilters = () => {
    setQ("");
    setCity("");
    setMinPrice("");
    setMaxPrice("");
    setRooms("all");
    setSort("rating");
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">البحث المتقدم</h1>
          <p className="text-muted-foreground">ابحث عن مسكنك القادم بسهولة وذكاء</p>
        </div>
        <Button 
          variant="outline" 
          className="md:hidden glass-panel border-white/10"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-4 h-4 ml-2" />
          تصفية النتائج
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters Sidebar */}
        <aside className={`w-full lg:w-80 glass-panel rounded-2xl p-6 h-fit shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Filter className="w-5 h-5 text-primary" />
              فلاتر البحث
            </h2>
            <Button variant="ghost" size="icon" onClick={clearFilters} className="h-8 w-8 rounded-full" title="مسح הפلاتر">
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">كلمة البحث</label>
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  value={q} 
                  onChange={(e) => setQ(e.target.value)} 
                  placeholder="اسم العقار..." 
                  className="pl-3 pr-10 bg-background/50 border-white/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">المدينة</label>
              <div className="relative">
                <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  value={city} 
                  onChange={(e) => setCity(e.target.value)} 
                  placeholder="المدينة..." 
                  className="pl-3 pr-10 bg-background/50 border-white/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">السعر (في الليلة)</label>
              <div className="flex gap-2 items-center">
                <Input 
                  type="number" 
                  value={minPrice} 
                  onChange={(e) => setMinPrice(e.target.value)} 
                  placeholder="من" 
                  className="bg-background/50 border-white/10"
                />
                <span className="text-muted-foreground">-</span>
                <Input 
                  type="number" 
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(e.target.value)} 
                  placeholder="إلى" 
                  className="bg-background/50 border-white/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">عدد الغرف</label>
              <Select value={rooms} onValueChange={setRooms}>
                <SelectTrigger className="bg-background/50 border-white/10">
                  <SelectValue placeholder="أي عدد" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">أي عدد</SelectItem>
                  <SelectItem value="1">1 غرفة</SelectItem>
                  <SelectItem value="2">2 غرفة</SelectItem>
                  <SelectItem value="3">3 غرف</SelectItem>
                  <SelectItem value="4">4 غرف أو أكثر</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">الترتيب</label>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="bg-background/50 border-white/10">
                  <SelectValue placeholder="الترتيب حسب..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">الأعلى تقييماً</SelectItem>
                  <SelectItem value="price_asc">السعر: من الأقل للأعلى</SelectItem>
                  <SelectItem value="price_desc">السعر: من الأعلى للأقل</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full bg-gradient-premium">تطبيق الفلاتر</Button>
          </form>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="glass-panel h-[320px] rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : data?.properties && data.properties.length > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">تم العثور على {data.properties.length} عقار</p>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.properties.map(property => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-panel p-16 rounded-2xl flex flex-col items-center justify-center text-center h-full min-h-[400px]">
              <Search className="w-16 h-16 text-muted-foreground mb-4 opacity-30" />
              <h3 className="text-2xl font-bold mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground max-w-md">
                لم نتمكن من العثور على عقارات تطابق بحثك. جرب تغيير بعض الفلاتر أو الكلمات الدلالية.
              </p>
              <Button variant="outline" className="mt-6 border-white/10" onClick={clearFilters}>
                مسح الفلاتر
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}