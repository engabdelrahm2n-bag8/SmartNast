import React from "react";
import { Link } from "wouter";
import { MapPin, Home, Star } from "lucide-react";
import { Property } from "@workspace/api-client-react";

export function PropertyCard({ property }: { property: Property }) {
  const imageUrl = property.image_url || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600";
  
  return (
    <Link href={`/details/${property.id}`} className="group block h-full">
      <div className="glass-panel rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] hover:border-primary/30 h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img 
            src={imageUrl} 
            alt={property.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent"></div>
          
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-black/50 backdrop-blur-md text-white border border-white/20">
              {property.price_per_night} ج.م / ليلة
            </span>
          </div>
          
          <div className="absolute bottom-3 right-3 left-3 flex justify-between items-end">
            <div>
              <h3 className="text-lg font-bold text-white leading-tight line-clamp-1">{property.title}</h3>
              <div className="flex items-center text-white/80 text-sm mt-1">
                <MapPin className="w-3.5 h-3.5 mr-1" />
                <span className="mr-1">{property.city}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4 flex-1 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-muted-foreground text-sm">
              <Home className="w-4 h-4 ml-1.5" />
              <span>{property.rooms} غرف</span>
            </div>
            
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="mr-1.5 text-sm font-medium">{property.rating_avg > 0 ? property.rating_avg.toFixed(1) : 'جديد'}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}