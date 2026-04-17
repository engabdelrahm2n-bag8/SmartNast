import React from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateProperty } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Building, PlusCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListPropertiesQueryKey } from "@workspace/api-client-react";

const formSchema = z.object({
  title: z.string().min(5, "يجب أن يكون العنوان 5 أحرف على الأقل"),
  description: z.string().optional(),
  city: z.string().min(2, "المدينة مطلوبة"),
  address: z.string().optional(),
  price_per_night: z.coerce.number().positive("يجب أن يكون السعر رقم موجب"),
  rooms: z.coerce.number().positive().int("يجب أن يكون عدد الغرف رقم صحيح"),
  image_url: z.string().url("رابط الصورة غير صالح").optional().or(z.literal('')),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
});

export default function AddPropertyPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createProperty = useCreateProperty();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      city: "",
      address: "",
      price_per_night: 0,
      rooms: 1,
      image_url: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createProperty.mutate({ data: values }, {
      onSuccess: (res) => {
        toast({ title: "نجاح", description: "تم إضافة العقار بنجاح!" });
        queryClient.invalidateQueries({ queryKey: getListPropertiesQueryKey() });
        setLocation(`/details/${res.id}`);
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة العقار.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto w-full">
      <div className="glass-panel p-8 md:p-12 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-[80px] -z-10"></div>

        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-white/10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-premium flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Building className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">إضافة عقار جديد</h1>
            <p className="text-muted-foreground mt-1">قم بتسجيل عقارك للبدء في تلقي الحجوزات</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>عنوان العقار</FormLabel>
                    <FormControl>
                      <Input placeholder="شقة فاخرة للإيجار..." className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>المدينة</FormLabel>
                    <FormControl>
                      <Input placeholder="القاهرة" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>العنوان التفصيلي (اختياري)</FormLabel>
                    <FormControl>
                      <Input placeholder="شارع التسعين، التجمع الخامس..." className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price_per_night"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>السعر في الليلة (ج.م)</FormLabel>
                    <FormControl>
                      <Input type="number" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>عدد الغرف</FormLabel>
                    <FormControl>
                      <Input type="number" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="image_url"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>رابط الصورة (اختياري)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://example.com/image.jpg" className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>الوصف</FormLabel>
                    <FormControl>
                      <Textarea placeholder="صف العقار ومميزاته..." className="h-32 bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="md:col-span-2 grid grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="lat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>خط العرض (Lat) (اختياري)</FormLabel>
                      <FormControl>
                        <Input type="number" step="any" className="bg-background/50 border-white/10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="lng"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>خط الطول (Lng) (اختياري)</FormLabel>
                      <FormControl>
                        <Input type="number" step="any" className="bg-background/50 border-white/10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

            </div>

            <Button type="submit" disabled={createProperty.isPending} className="w-full h-14 text-lg font-bold bg-gradient-premium rounded-xl mt-8">
              {createProperty.isPending ? "جاري الإضافة..." : (
                <><PlusCircle className="ml-2 w-5 h-5" /> إضافة العقار</>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}