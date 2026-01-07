import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Search, MapPin, Heart, Brain, Bone, Eye, Ear, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PatientDoctorFilterQuizProps {
  specializations: string[];
  hospitalAreas: string[];
  onSubmit: (specialization: string, hospitalArea: string) => void;
  onCancel: () => void;
}

interface Question {
  id: number;
  text: string;
  options: { value: string; label: string; icon?: React.ElementType }[];
  type: 'specialization' | 'area';
}

const getSpecializationOptions = (specializations: string[]) => [
  ...specializations.map(s => ({ value: s, label: s, icon: Stethoscope })),
  { value: "Any", label: "Any Specialization" },
];

const getAreaOptions = (hospitalAreas: string[]) => [
  ...hospitalAreas.map(area => ({ value: area, label: area, icon: MapPin })),
  { value: "Any", label: "Any Area" },
];

export const PatientDoctorFilterQuiz: React.FC<PatientDoctorFilterQuizProps> = ({
  specializations,
  hospitalAreas,
  onSubmit,
  onCancel,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ specialization: string | null; area: string | null }>({
    specialization: null,
    area: null,
  });

  const questions: Question[] = [
    {
      id: 1,
      text: "What type of medical specialist are you looking for?",
      options: getSpecializationOptions(specializations),
      type: 'specialization',
    },
    {
      id: 2,
      text: "Which area of Singapore is most convenient for you?",
      options: getAreaOptions(hospitalAreas),
      type: 'area',
    },
  ];

  const handleAnswer = (value: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    
    // Update answers based on the current question type
    const updatedAnswers = {
      ...answers,
      [currentQuestion.type]: value === "Any" ? '' : value, // Use empty string for "Any" to simplify filtering
    };
    setAnswers(updatedAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // This is the final submission.
      // Ensure specialization and area are passed in the correct order.
      onSubmit(updatedAnswers.specialization || '', updatedAnswers.area || '');
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <Card className="card-style p-6 text-center">
      <CardHeader>
        <CardTitle className="text-3xl text-primary flex items-center justify-center">
          <Search className="h-7 w-7 mr-3" /> Find Your Perfect Doctor
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Answer a few questions to get personalized doctor recommendations.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-foreground">{currentQuestion.text}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map(option => (
              <Button
                key={option.value}
                variant="outline"
                className={cn(
                  "btn-secondary-apple flex items-center justify-start text-left h-auto py-3",
                  (answers[currentQuestion.type] === option.value || (option.value === "Any" && answers[currentQuestion.type] === '')) && "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
                onClick={() => handleAnswer(option.value)}
              >
                {option.icon && <option.icon className="h-5 w-5 mr-3 text-primary" />}
                {option.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex justify-between gap-4 mt-6">
          {currentQuestionIndex > 0 && (
            <Button onClick={handleBack} variant="outline" className="btn-secondary-apple">
              Back
            </Button>
          )}
          <Button onClick={onCancel} variant="outline" className="btn-secondary-apple">
            Skip Quiz
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
