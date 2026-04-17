import React, { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetProperty, useListMessages, useSendMessage, useCreateReview } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Home as HomeIcon, Star, CalendarDays, Send, MessageCircle, User } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetPropertyQueryKey, getListMessagesQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function DetailsPage() {
  const [, params] = useRoute("/details/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useGetProperty(id, { query: { enabled: !!id } });
  const { data: messagesData } = useListMessages(id, { query: { enabled: !!id && isAuthenticated } });
  
  const sendMessageMutation = useSendMessage();
  const createReviewMutation = useCreateReview();

  const [message, setMessage] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !id) return;
    
    sendMessageMutation.mutate(
      { data: { property_id: id, body: message } },
      {
        onSuccess: () => {
          setMessage("");
          queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey(id) });
        },
        onError: () => {
          toast({ title: "خطأ", description: "لم يتم إرسال الرسالة", variant: "destructive" });
        }
      }
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    createReviewMutation.mutate(
      { id, data: { rating: reviewRating, comment: reviewComment } },
      {
        onSuccess: () => {
          setReviewComment("");
          setReviewRating(5);
          queryClient.invalidateQueries({ queryKey: getGetPropertyQueryKey(id) });
          toast({ title: "تم", description: "تم إضافة تقييمك بنجاح" });
        },
        onError: () => {
          toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة التقييم", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-8 w-full">
      <div className="h-[400px] bg-white/5 rounded-3xl w-full"></div>
      <div className="h-12 bg-white/5 rounded-xl w-1/3"></div>
      <div className="h-4 bg-white/5 rounded w-1/4"></div>
      <div className="h-32 bg-white/5 rounded-xl w-full"></div>
    </div>;
  }

  if (!data?.property) {
    return <div className="text-center py-20 text-xl font-bold">العقار غير موجود</div>;
  }

  const { property, owner, reviews } = data;
  const imageUrl = property.image_url || "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200";
  const mapUrl = `https://maps.google.com/maps?q=${property.lat || 30.0444},${property.lng || 31.2357}&hl=ar&z=14&output=embed`;

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header Image */}
      <div className="w-full h-[300px] md:h-[500px] rounded-3xl overflow-hidden relative glass-panel">
        <img src={imageUrl} alt={property.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"></div>
        <div className="absolute bottom-6 md:bottom-12 right-6 md:right-12 left-6">
          <div className="flex flex-wrap gap-3 mb-4">
            <span className="px-3 py-1 bg-primary/80 backdrop-blur-md rounded-full text-white text-sm font-bold border border-white/20">
              {property.price_per_night} ج.م / ليلة
            </span>
            <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-white text-sm border border-white/10 flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              {property.rating_avg > 0 ? property.rating_avg.toFixed(1) : 'جديد'}
            </span>
            <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-white text-sm border border-white/10 flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {property.city}
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight drop-shadow-lg">{property.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="col-span-1 lg:col-span-2 flex flex-col gap-8">
          
          <section className="glass-panel p-6 md:p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <HomeIcon className="text-primary w-6 h-6" />
              عن العقار
            </h2>
            <div className="flex gap-6 mb-6 pb-6 border-b border-white/10">
              <div className="flex flex-col">
                <span className="text-muted-foreground text-sm">الغرف</span>
                <span className="text-xl font-bold">{property.rooms}</span>
              </div>
              <div className="w-px bg-white/10"></div>
              <div className="flex flex-col">
                <span className="text-muted-foreground text-sm">المدينة</span>
                <span className="text-xl font-bold">{property.city}</span>
              </div>
            </div>
            <div className="prose prose-invert max-w-none">
              <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">{property.description || "لا يوجد وصف."}</p>
            </div>
          </section>

          <section className="glass-panel p-6 md:p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <MapPin className="text-secondary w-6 h-6" />
              الموقع
            </h2>
            <div className="w-full h-[300px] rounded-xl overflow-hidden border border-white/10">
              <iframe 
                src={mapUrl} 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
            {property.address && <p className="mt-4 text-muted-foreground">{property.address}</p>}
          </section>

          <section className="glass-panel p-6 md:p-8 rounded-3xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Star className="text-yellow-400 w-6 h-6" />
              التقييمات
            </h2>
            
            {reviews && reviews.length > 0 ? (
              <div className="space-y-4 mb-8">
                {reviews.map(review => (
                  <div key={review.id} className="bg-background/50 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold">{review.user_name}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(star => (
                          <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
                        ))}
                      </div>
                    </div>
                    {review.comment && <p className="text-muted-foreground text-sm">{review.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground mb-8">لا توجد تقييمات بعد.</p>
            )}

            {isAuthenticated && (
              <form onSubmit={handleReviewSubmit} className="bg-background/30 p-6 rounded-2xl border border-white/5">
                <h3 className="font-bold mb-4">أضف تقييمك</h3>
                <div className="flex gap-2 mb-4 flex-row-reverse justify-end">
                  {[5,4,3,2,1].map(star => (
                    <button 
                      key={star} 
                      type="button" 
                      onClick={() => setReviewRating(star)}
                      className={`focus:outline-none ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-600'}`}
                    >
                      <Star className="w-8 h-8 fill-current" />
                    </button>
                  ))}
                </div>
                <Textarea 
                  placeholder="اكتب تعليقك هنا..." 
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="mb-4 bg-background/50 border-white/10"
                />
                <Button type="submit" disabled={createReviewMutation.isPending} className="bg-gradient-premium">
                  إرسال التقييم
                </Button>
              </form>
            )}
          </section>

        </div>

        {/* Sidebar Actions */}
        <div className="col-span-1 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-3xl sticky top-24">
            <div className="text-3xl font-extrabold mb-2 text-gradient">{property.price_per_night} ج.م</div>
            <div className="text-muted-foreground mb-6">لكل ليلة</div>
            
            <Link href={`/booking/${property.id}`} className="w-full block">
              <Button size="lg" className="w-full bg-gradient-premium shadow-[0_0_20px_rgba(59,130,246,0.3)] font-bold text-lg h-14 mb-4">
                احجز الآن
              </Button>
            </Link>

            <hr className="border-white/10 my-6" />
            
            {owner && (
              <div className="flex items-center gap-4 mb-6 bg-background/50 p-4 rounded-2xl border border-white/5">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                  {owner.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-sm text-muted-foreground">المالك</div>
                  <div className="font-bold">{owner.name}</div>
                </div>
              </div>
            )}

            {isAuthenticated ? (
              <div className="bg-background/30 rounded-2xl border border-white/10 overflow-hidden flex flex-col h-[400px]">
                <div className="p-4 border-b border-white/10 bg-white/5 font-bold flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-primary" />
                  تواصل مع المالك
                </div>
                <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                  {messagesData?.messages && messagesData.messages.length > 0 ? (
                    messagesData.messages.map(msg => (
                      <div key={msg.id} className={`max-w-[85%] rounded-2xl p-3 text-sm ${msg.from_name === owner?.name ? 'bg-white/10 rounded-tr-none self-start' : 'bg-primary/20 text-white rounded-tl-none self-end'}`}>
                        <div className="font-bold text-xs mb-1 opacity-70">{msg.from_name}</div>
                        <div>{msg.body}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-muted-foreground text-sm my-auto">لا توجد رسائل. ابدأ المحادثة الآن.</div>
                  )}
                </div>
                <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-white/5 flex gap-2">
                  <Input 
                    value={message} 
                    onChange={e => setMessage(e.target.value)} 
                    placeholder="اكتب رسالة..." 
                    className="bg-background border-white/10 h-10"
                  />
                  <Button type="submit" size="icon" disabled={sendMessageMutation.isPending || !message.trim()} className="h-10 w-10 shrink-0 bg-primary">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            ) : (
              <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10">
                <MessageCircle className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground mb-4">قم بتسجيل الدخول للتواصل مع المالك</p>
                <Link href="/login">
                  <Button variant="outline" className="w-full border-white/20">تسجيل الدخول</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}