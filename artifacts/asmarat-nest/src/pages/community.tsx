import React from "react";
import { Quote, MessageSquareHeart } from "lucide-react";
import { motion } from "framer-motion";

const quotes = [
  {
    id: 1,
    text: "Asmarat Nest غيرت طريقتي في البحث عن سكن. وجدت استوديو رائع في التجمع الخامس في أقل من يومين، وتجربة الدفع كانت سلسة جداً.",
    author: "أحمد محمود",
    role: "مستأجر",
    rating: 5,
    avatar: "أ",
    color: "primary"
  },
  {
    id: 2,
    text: "كمالك عقار، هذه المنصة وفرت علي الكثير من العناء في إدارة المستأجرين وتحصيل الإيجارات. الواجهة ممتازة والدعم الفني متجاوب.",
    author: "سارة عبد الرحمن",
    role: "مالك عقار",
    rating: 5,
    avatar: "س",
    color: "secondary"
  },
  {
    id: 3,
    text: "الاختبار الذكي كان مفيداً جداً! كنت محتاراً بين السكن الخاص والمشترك، والاختبار وجهني لاختيار سكن مشترك مناسب جداً لميزانيتي.",
    author: "كريم حسن",
    role: "طالب",
    rating: 4,
    avatar: "ك",
    color: "accent"
  },
  {
    id: 4,
    text: "التجربة البصرية للتطبيق ممتعة جداً. التصميم المظلم يجعله يبدو كتطبيق عالمي من الفئة الأولى. أتمنى إضافة المزيد من العقارات في الإسكندرية.",
    author: "نور طارق",
    role: "مستأجر",
    rating: 5,
    avatar: "ن",
    color: "primary"
  }
];

export default function CommunityPage() {
  return (
    <div className="w-full flex flex-col gap-12">
      <div className="text-center mt-8">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 items-center justify-center mb-6 border border-white/10 shadow-[0_0_40px_rgba(139,92,246,0.3)]">
          <MessageSquareHeart className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-gradient">مجتمع Asmarat Nest</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
          نفخر بثقة الآلاف من المستخدمين في مصر. استكشف تجاربهم وقصص نجاحهم مع منصتنا.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto w-full">
        {quotes.map((quote, idx) => (
          <motion.div 
            key={quote.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="glass-panel p-8 rounded-3xl border border-white/5 relative group hover:border-white/20 transition-all"
          >
            <Quote className={`absolute top-6 left-6 w-12 h-12 opacity-10 text-${quote.color}`} />
            
            <div className="flex gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={`w-5 h-5 ${i < quote.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
              ))}
            </div>

            <p className="text-lg leading-relaxed text-foreground/90 mb-8 min-h-[100px]">
              "{quote.text}"
            </p>

            <div className="flex items-center gap-4 pt-6 border-t border-white/10">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl text-white bg-${quote.color}/30 border border-${quote.color}/50`}>
                {quote.avatar}
              </div>
              <div>
                <div className="font-bold text-white">{quote.author}</div>
                <div className="text-sm text-muted-foreground">{quote.role}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}