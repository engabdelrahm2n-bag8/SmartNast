import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSavePayment, PaymentBodyPlan } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetDashboardQueryKey } from "@workspace/api-client-react";

const formSchema = z.object({
  plan: z.enum([PaymentBodyPlan.basic, PaymentBodyPlan.pro, PaymentBodyPlan.plus]),
  cardName: z.string().min(2, "الاسم مطلوب"),
  cardNumber: z.string().min(16, "رقم بطاقة غير صالح"),
  expiry: z.string().min(5, "تاريخ انتهاء غير صالح"),
  cvv: z.string().min(3, "CVV غير صالح").optional(),
});

export default function PaymentPage() {
  const { toast } = useToast();
  const savePayment = useSavePayment();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { plan: PaymentBodyPlan.pro, cardName: "", cardNumber: "", expiry: "", cvv: "" },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    savePayment.mutate({ data: { plan: values.plan, cardName: values.cardName, cardNumber: values.cardNumber, expiry: values.expiry } }, {
      onSuccess: () => {
        toast({ title: "نجاح", description: "تم ترقية باقتك بنجاح!" });
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
        form.reset();
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء معالجة الدفع.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold mb-4">ترقية الحساب</h1>
        <p className="text-muted-foreground text-lg">اختر الباقة المناسبة لاحتياجاتك واستمتع بمميزات إضافية</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="plan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-bold mb-4 block">اختر الباقة</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 gap-4">
                        <FormItem className="glass-panel p-4 rounded-2xl flex items-center justify-between border-white/10 cursor-pointer hover:border-primary/50 transition-colors [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/5">
                          <div className="flex items-center gap-4">
                            <FormControl><RadioGroupItem value={PaymentBodyPlan.basic} /></FormControl>
                            <div>
                              <div className="font-bold text-lg">الأساسية</div>
                              <div className="text-sm text-muted-foreground">مميزات محدودة</div>
                            </div>
                          </div>
                          <div className="font-bold text-xl">مجانًا</div>
                        </FormItem>

                        <FormItem className="glass-panel p-4 rounded-2xl flex items-center justify-between border-white/10 cursor-pointer hover:border-secondary/50 transition-colors relative overflow-hidden [&:has([data-state=checked])]:border-secondary [&:has([data-state=checked])]:bg-secondary/10">
                          <div className="absolute top-0 right-0 px-3 py-1 bg-secondary text-white text-xs font-bold rounded-bl-xl">الأكثر شعبية</div>
                          <div className="flex items-center gap-4">
                            <FormControl><RadioGroupItem value={PaymentBodyPlan.pro} /></FormControl>
                            <div>
                              <div className="font-bold text-lg text-secondary">برو (Pro)</div>
                              <div className="text-sm text-muted-foreground">تواصل غير محدود مع الملاك</div>
                            </div>
                          </div>
                          <div className="font-bold text-xl text-gradient">200 ج.م<span className="text-sm font-normal text-muted-foreground">/شهر</span></div>
                        </FormItem>

                        <FormItem className="glass-panel p-4 rounded-2xl flex items-center justify-between border-white/10 cursor-pointer hover:border-accent/50 transition-colors [&:has([data-state=checked])]:border-accent [&:has([data-state=checked])]:bg-accent/10">
                          <div className="flex items-center gap-4">
                            <FormControl><RadioGroupItem value={PaymentBodyPlan.plus} /></FormControl>
                            <div>
                              <div className="font-bold text-lg text-accent">بلس (Plus)</div>
                              <div className="text-sm text-muted-foreground">أولوية في الدعم وإبراز العقارات</div>
                            </div>
                          </div>
                          <div className="font-bold text-xl text-gradient">500 ج.م<span className="text-sm font-normal text-muted-foreground">/شهر</span></div>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  بيانات الدفع
                </h3>

                <FormField
                  control={form.control}
                  name="cardName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم على البطاقة</FormLabel>
                      <FormControl><Input className="bg-background/50 border-white/10" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cardNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم البطاقة</FormLabel>
                      <FormControl><Input className="bg-background/50 border-white/10 text-left" dir="ltr" placeholder="0000 0000 0000 0000" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="expiry"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>تاريخ الانتهاء</FormLabel>
                        <FormControl><Input className="bg-background/50 border-white/10 text-left" dir="ltr" placeholder="MM/YY" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cvv"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CVV</FormLabel>
                        <FormControl><Input type="password" maxLength={3} className="bg-background/50 border-white/10 text-left" dir="ltr" placeholder="123" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button type="submit" disabled={savePayment.isPending} className="w-full h-14 text-lg font-bold bg-gradient-premium rounded-xl">
                {savePayment.isPending ? "جاري الدفع..." : "تأكيد الدفع"}
              </Button>
            </form>
          </Form>
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-24 glass-panel p-8 rounded-3xl border border-white/10">
            <h3 className="text-2xl font-bold mb-6">لماذا الترقية؟</h3>
            <ul className="space-y-4">
              {[
                "أولوية في عرض العقارات في نتائج البحث (للملاك)",
                "تواصل غير محدود وبدون قيود مع الملاك (للمستأجرين)",
                "الحصول على شارة الحساب الموثق",
                "خصومات حصرية على الخدمات الإضافية",
                "دعم فني على مدار الساعة"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0" />
                  <span className="text-foreground/80 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}