import React, { useState } from "react";
import { useLocation } from "wouter";
import { useSaveQuizResult } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Brain, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { getGetDashboardQueryKey } from "@workspace/api-client-react";

const questions = [
  {
    id: "purpose",
    title: "ما هو الغرض الرئيسي من السكن؟",
    options: [
      { value: "study", label: "الدراسة في الجامعة" },
      { value: "work", label: "العمل" },
      { value: "family", label: "سكن عائلي" },
    ]
  },
  {
    id: "budget",
    title: "ما هي ميزانيتك الشهرية التقريبية؟ (ج.م)",
    options: [
      { value: "3000", label: "أقل من 3000" },
      { value: "6000", label: "من 3000 إلى 6000" },
      { value: "10000", label: "أكثر من 6000" },
    ]
  },
  {
    id: "privacy",
    title: "ما هو مستوى الخصوصية المفضل لديك؟",
    options: [
      { value: "shared", label: "مشاركة الغرفة لا مانع لدي" },
      { value: "private_room", label: "غرفة خاصة في سكن مشترك" },
      { value: "private_apt", label: "شقة/استوديو خاص بالكامل" },
    ]
  },
  {
    id: "lifestyle",
    title: "ما هو أسلوب حياتك المفضل؟",
    options: [
      { value: "social", label: "اجتماعي وأحب التعرف على أشخاص جدد" },
      { value: "quiet", label: "هادئ وأفضل العزلة" },
      { value: "balanced", label: "متوازن" },
    ]
  },
  {
    id: "distance",
    title: "ما هي المسافة المقبولة للعمل/الجامعة؟",
    options: [
      { value: "10", label: "أقل من 10 دقائق (مشي)" },
      { value: "30", label: "حتى 30 دقيقة (مواصلات)" },
      { value: "60", label: "لا يهم طالما السكن جيد" },
    ]
  }
];

export default function QuizPage() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string | null>(null);
  
  const saveResult = useSaveQuizResult();
  const queryClient = useQueryClient();

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(curr => curr + 1);
    } else {
      calculateResult();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(curr => curr - 1);
    }
  };

  const calculateResult = () => {
    // Simple logic for demonstration
    let recommendation = "سكن مشترك طلابي";
    if (answers.privacy === "private_apt" || Number(answers.budget) >= 10000) {
      recommendation = "استوديو / خاص";
    } else if (answers.lifestyle === "social" && answers.privacy !== "private_apt") {
      recommendation = "كوليفنج اجتماعي";
    }

    setResult(recommendation);

    saveResult.mutate({
      data: {
        recommendation,
        purpose: answers.purpose,
        budget: Number(answers.budget) || undefined,
        privacy: answers.privacy,
        lifestyle: answers.lifestyle,
        distance: Number(answers.distance) || undefined,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
      }
    });
  };

  if (result) {
    return (
      <div className="max-w-2xl mx-auto w-full text-center mt-12">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          className="glass-panel p-12 rounded-3xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent -z-10"></div>
          <Sparkles className="w-16 h-16 text-primary mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">السكن الأنسب لك هو:</h2>
          <h1 className="text-5xl font-black text-gradient mb-8 py-2">{result}</h1>
          <p className="text-muted-foreground mb-10 max-w-md mx-auto">
            بناءً على إجاباتك، هذا هو النوع الذي سيوفر لك أقصى درجات الراحة والتوافق مع أسلوب حياتك.
          </p>
          <Button size="lg" className="bg-gradient-premium rounded-xl h-14 px-8 text-lg font-bold" onClick={() => setLocation("/search")}>
            تصفح العقارات المناسبة
          </Button>
        </motion.div>
      </div>
    );
  }

  const question = questions[currentStep];

  return (
    <div className="max-w-2xl mx-auto w-full mt-12">
      <div className="glass-panel p-8 md:p-12 rounded-3xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">الاختبار الذكي</h1>
            <p className="text-sm text-muted-foreground">خطوة {currentStep + 1} من {questions.length}</p>
          </div>
        </div>

        <div className="w-full bg-white/5 h-2 rounded-full mb-8 overflow-hidden">
          <div className="h-full bg-gradient-premium transition-all duration-500 ease-out" style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}></div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="min-h-[200px]"
          >
            <h2 className="text-2xl font-bold mb-6">{question.title}</h2>
            <RadioGroup 
              value={answers[question.id] || ""} 
              onValueChange={(val) => setAnswers(prev => ({ ...prev, [question.id]: val }))}
              className="space-y-4"
            >
              {question.options.map(opt => (
                <Label
                  key={opt.value}
                  className={`flex items-center p-4 rounded-xl border transition-all cursor-pointer ${
                    answers[question.id] === opt.value 
                      ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]" 
                      : "border-white/10 bg-background/50 hover:bg-white/5"
                  }`}
                >
                  <RadioGroupItem value={opt.value} className="mr-4" />
                  <span className="text-lg font-medium select-none">{opt.label}</span>
                </Label>
              ))}
            </RadioGroup>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-10 pt-6 border-t border-white/10">
          <Button variant="ghost" onClick={handlePrev} disabled={currentStep === 0} className="hover:bg-white/5">
            <ArrowRight className="ml-2 w-4 h-4" /> السابق
          </Button>
          <Button 
            onClick={handleNext} 
            disabled={!answers[question.id]} 
            className="bg-white text-primary hover:bg-white/90 rounded-xl px-8"
          >
            {currentStep === questions.length - 1 ? "إظهار النتيجة" : "التالي"} <ArrowLeft className="mr-2 w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}