import React, { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetProperty, useCreateBooking } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays, CreditCard } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListBookingsQueryKey } from "@workspace/api-client-react";

const formSchema = z.object({
  start_date: z.string().min(1, "تاريخ البداية مطلوب"),
  end_date: z.string().min(1, "تاريخ النهاية مطلوب"),
});

export default function BookingPage() {
  const [, params] = useRoute("/booking/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetProperty(id, { query: { enabled: !!id } });
  const createBooking = useCreateBooking();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      start_date: "",
      end_date: "",
    },
  });

  const calculateTotal = (start: string, end: string, pricePerNight: number) => {
    if (!start || !end) {
      setTotalPrice(0);
      return;
    }
    const s = new Date(start);
    const e = new Date(end);
    const diffTime = Math.abs(e.getTime() - s.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setTotalPrice(diffDays * pricePerNight);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!id) return;
    createBooking.mutate({ data: { property_id: id, start_date: values.start_date, end_date: values.end_date } }, {
      onSuccess: () => {
        toast({ title: "تم الحجز", description: "تم تأكيد حجزك بنجاح!" });
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        setLocation("/profile");
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء الحجز.", variant: "destructive" });
      }
    });
  };

  if (isLoading) return <div className="animate-pulse space-y-4 w-full max-w-md mx-auto mt-20"><div className="h-64 bg-white/5 rounded-3xl"></div></div>;
  if (!data?.property) return <div className="text-center mt-20">العقار غير موجود</div>;

  const { property } = data;

  return (
    <div className="max-w-2xl mx-auto w-full">
      <div className="glass-panel p-8 md:p-12 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>

        <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
          <CalendarDays className="text-primary w-8 h-8" />
          تأكيد الحجز
        </h1>

        <div className="bg-background/50 p-6 rounded-2xl border border-white/5 mb-8">
          <h2 className="text-xl font-bold mb-2">{property.title}</h2>
          <p className="text-muted-foreground">{property.city}</p>
          <div className="mt-4 font-bold text-gradient text-2xl">{property.price_per_night} ج.م / ليلة</div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>تاريخ الوصول</FormLabel>
                    <FormControl>
                      <Input type="date" className="bg-background/50 border-white/10" {...field} onChange={(e) => {
                        field.onChange(e);
                        setStartDate(e.target.value);
                        calculateTotal(e.target.value, endDate, property.price_per_night);
                      }} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>تاريخ المغادرة</FormLabel>
                    <FormControl>
                      <Input type="date" className="bg-background/50 border-white/10" {...field} onChange={(e) => {
                        field.onChange(e);
                        setEndDate(e.target.value);
                        calculateTotal(startDate, e.target.value, property.price_per_night);
                      }} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {totalPrice > 0 && (
              <div className="bg-primary/10 border border-primary/20 p-6 rounded-2xl flex justify-between items-center mt-6">
                <div>
                  <div className="text-sm text-primary mb-1">الإجمالي المستحق</div>
                  <div className="text-3xl font-bold">{totalPrice} ج.م</div>
                </div>
                <CreditCard className="w-10 h-10 text-primary opacity-50" />
              </div>
            )}

            <Button type="submit" disabled={createBooking.isPending || totalPrice <= 0} className="w-full h-14 text-lg font-bold bg-gradient-premium rounded-xl mt-8">
              {createBooking.isPending ? "جاري التأكيد..." : "تأكيد الحجز والدفع"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}