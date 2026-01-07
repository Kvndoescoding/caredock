import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useAppContext } from '../App';
import { Hospital, DoctorProfile } from '../types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Stethoscope, MapPin, Heart, Brain, Bone, Eye, Ear, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Question {
  id: number;
  text: string;
  options: { value: string; label: string; icon?: React.ElementType }[];
  type: 'specialization' | 'area';
}

const questions: Question[] = [
  {
    id: 1,
    text: "What type of medical specialist are you looking for?",
    options: [
      { value: "Cardiology", label: "Heart Specialist", icon: Heart },
      { value: "ENT", label: "Ear, Nose, Throat Specialist", icon: Ear },
      { value: "Pediatrics", label: "Children's Doctor" },
      { value: "General Practice", label: "General Practitioner" },
      { value: "Dermatology", label: "Skin Specialist" },
      { value: "Orthopedics", label: "Bone & Joint Specialist", icon: Bone },
      { value: "Ophthalmology", label: "Eye Specialist", icon: Eye },
      { value: "Neurology", label: "Brain & Nerve Specialist", icon: Brain },
    ],
    type: 'specialization',
  },
  {
    id: 2,
    text: "Which area of Singapore is most convenient for you?",
    options: [
      { value: "Central", label: "Central", icon: MapPin },
      { value: "North", label: "North", icon: MapPin },
      { value: "South", label: "South", icon: MapPin },
      { value: "East", label: "East", icon: MapPin },
      { value: "West", label: "West", icon: MapPin },
      { value: "Any", label: "Any Area" },
    ],
    type: 'area',
  },
];

const DoctorQuiz: React.FC = () => {
  const { registeredDoctors, hospitals } = useAppContext();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ specialization: string | null; area: string | null }>({
    specialization: null,
    area: null,
  });
  const [suggestedDoctors, setSuggestedDoctors] = useState<DoctorProfile[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const handleAnswer = (value: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.type]: value === "Any" ? null : value,
    }));

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
      findDoctors();
    }
  };

  const findDoctors = () => {
    const { specialization, area } = answers;

    let filteredDoctors = registeredDoctors;

    if (specialization) {
      filteredDoctors = filteredDoctors.filter(doc => doc.specialization === specialization);
    }

    if (area) {
      filteredDoctors = filteredDoctors.filter(doc => {
        const hospital = hospitals.find(h => h.id === doc.hospitalId);
        return hospital && hospital.area === area;
      });
    }

    setSuggestedDoctors(filteredDoctors);
    if (filteredDoctors.length === 0) {
      toast.info("No doctors found matching your criteria. Try broadening your search!");
    } else {
      toast.success(`Found ${filteredDoctors.length} doctor(s) matching your preferences!`);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setAnswers({ specialization: null, area: null });
    setSuggestedDoctors([]);
    setQuizCompleted(false);
  };

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="flex flex-col items-center p-8">
      <div className="max-w-2xl w-full space-y-8">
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
            {!quizCompleted ? (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-foreground">{currentQuestion.text}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map(option => (
                    <Button
                      key={option.value}
                      variant="outline"
                      className="btn-secondary-apple flex items-center justify-start text-left h-auto py-3"
                      onClick={() => handleAnswer(option.value)}
                    >
                      {option.icon && <option.icon className="h-5 w-5 mr-3 text-primary" />}
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-primary">Your Doctor Suggestions</h3>
                {suggestedDoctors.length === 0 ? (
                  <p className="text-muted-foreground">
                    No doctors found matching your criteria. Please try again with different selections.
                  </p>
                ) : (
                  <ScrollArea className="h-[300px] w-full pr-4">
                    <ul className="space-y-3">
                      {suggestedDoctors.map(doctor => {
                        const hospital = hospitals.find(h => h.id === doctor.hospitalId);
                        return (
                          <li key={doctor.id} className="card-style p-4 flex items-center space-x-4">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={doctor.imageUrl} alt={doctor.name} />
                              <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold text-foreground">Dr. {doctor.name}</p>
                              <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
                              {hospital && (
                                <p className="text-xs text-muted-foreground flex items-center">
                                  <MapPin className="h-3 w-3 mr-1" /> {hospital.name}, {hospital.area}
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </ScrollArea>
                )}
                <Button onClick={resetQuiz} className="w-full btn-secondary-apple">
                  Start Quiz Again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DoctorQuiz;
