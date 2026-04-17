import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSendSupportTicket } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LifeBuoy, Send, Mail, Phone } from "lucide-react";

const formSchema = z.object({
  subject: z.string().min(5, "يجب أن يكون الموضوع 5 أحرف على الأقل"),
  message: z.string().min(20, "يجب أن تكون الرسالة 20 حرفاً على الأقل لتقديم تفاصيل كافية"),
});

export default function SupportPage() {
  const { toast } = useToast();
  const sendTicket = useSendSupportTicket();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { subject: "", message: "" },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    sendTicket.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "تم الإرسال", description: "تم استلام رسالتك. سنتواصل معك قريباً." });
        form.reset();
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إرسال الرسالة.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-12">
      <div className="text-center mt-8">
        <h1 className="text-4xl font-extrabold mb-4">الدعم الفني والمساعدة</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          نحن هنا لمساعدتك. تواصل معنا لأي استفسارات أو مشكلات تواجهها في المنصة.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-primary/5">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-4">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-xl mb-2">مركز المساعدة</h3>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              فريق الدعم متاح على مدار الساعة طوال أيام الأسبوع للرد على استفساراتكم وحل المشكلات التقنية.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-white/5">
             <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"><Mail className="w-5 h-5" /></div>
                  <div>
                    <div className="text-xs text-muted-foreground">البريد الإلكتروني</div>
                    <div className="font-bold" dir="ltr">support@asmaratnest.com</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"><Phone className="w-5 h-5" /></div>
                  <div>
                    <div className="text-xs text-muted-foreground">رقم الهاتف (مصر)</div>
                    <div className="font-bold" dir="ltr">+20 100 123 4567</div>
                  </div>
                </div>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 glass-panel p-8 md:p-10 rounded-3xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-[80px] pointer-events-none"></div>
          
          <h2 className="text-2xl font-bold mb-6 relative z-10">إرسال تذكرة دعم</h2>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 relative z-10">
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الموضوع</FormLabel>
                    <FormControl>
                      <Input placeholder="مثال: مشكلة في الدفع، استفسار عن عقار..." className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>التفاصيل</FormLabel>
                    <FormControl>
                      <Textarea placeholder="اشرح مشكلتك بالتفصيل هنا ليتمكن فريق الدعم من مساعدتك بأسرع وقت..." className="min-h-[150px] bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={sendTicket.isPending} className="h-12 px-8 bg-gradient-premium font-bold">
                {sendTicket.isPending ? "جاري الإرسال..." : (
                  <><Send className="ml-2 w-4 h-4" /> إرسال الرسالة</>
                )}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}