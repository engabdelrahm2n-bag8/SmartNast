import React from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRegister, RegisterBodyRole } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, UserPlus } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور 6 أحرف على الأقل"),
  phone: z.string().optional(),
  role: z.enum([RegisterBodyRole.student, RegisterBodyRole.tenant, RegisterBodyRole.owner]),
});

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "", phone: "", role: RegisterBodyRole.tenant },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    registerMutation.mutate({ data: values }, {
      onSuccess: (res) => {
        login(res.token);
        toast({ title: "مرحباً", description: "تم إنشاء الحساب بنجاح" });
        setLocation("/");
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء التسجيل", variant: "destructive" });
      }
    });
  };

  return (
    <div className="flex-1 flex items-center justify-center py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-full bg-gradient-premium items-center justify-center text-white mb-4 shadow-[0_0_30px_rgba(59,130,246,0.5)]">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold mb-2">حساب جديد</h1>
          <p className="text-muted-foreground">انضم إلى مجتمع Asmarat Nest</p>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary/20 rounded-full blur-[60px] pointer-events-none"></div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 relative z-10">
              
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الاسم الكامل</FormLabel>
                    <FormControl>
                      <Input placeholder="أحمد محمد" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>البريد الإلكتروني</FormLabel>
                    <FormControl>
                      <Input placeholder="example@domain.com" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>كلمة المرور</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-3 pt-2 border-t border-white/10">
                    <FormLabel>نوع الحساب</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-2"
                      >
                        <FormItem className="flex items-center space-x-3 space-x-reverse space-y-0 bg-background/30 p-3 rounded-xl border border-white/5">
                          <FormControl><RadioGroupItem value={RegisterBodyRole.student} /></FormControl>
                          <FormLabel className="font-normal cursor-pointer flex-1">طالب (بحث عن سكن مشترك)</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-x-reverse space-y-0 bg-background/30 p-3 rounded-xl border border-white/5">
                          <FormControl><RadioGroupItem value={RegisterBodyRole.tenant} /></FormControl>
                          <FormLabel className="font-normal cursor-pointer flex-1">مستأجر (بحث عن شقة/استوديو)</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-x-reverse space-y-0 bg-background/30 p-3 rounded-xl border border-white/5">
                          <FormControl><RadioGroupItem value={RegisterBodyRole.owner} /></FormControl>
                          <FormLabel className="font-normal cursor-pointer flex-1">مالك (تأجير عقارات)</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={registerMutation.isPending} className="w-full h-12 bg-gradient-premium text-base font-bold mt-6 shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                {registerMutation.isPending ? "جاري التسجيل..." : (
                  <><UserPlus className="ml-2 w-5 h-5" /> إنشاء الحساب</>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center text-sm text-muted-foreground relative z-10">
            لديك حساب بالفعل؟ <Link href="/login" className="text-primary font-bold hover:underline">سجل دخولك</Link>
          </div>
        </div>
      </div>
    </div>
  );
}