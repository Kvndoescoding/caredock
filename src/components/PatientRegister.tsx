import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAppContext } from '../App';
import { toast } from 'sonner';
import { PlusCircle } from 'lucide-react';

export const PatientRegister: React.FC = () => {
  const { registerPatient } = useAppContext();
  const [patientName, setPatientName] = useState('');
  const navigate = useNavigate();

  const handleRegister = () => {
    if (patientName.trim()) {
      const newPatient = registerPatient(patientName.trim());
      if (newPatient) {
        navigate('/patient');
      }
    } else {
      toast.error('Please enter your full name.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <Card className="card-style p-6 max-w-md w-full">
        <CardHeader>
          <CardTitle className="text-3xl text-primary mb-2">Register as New Patient</CardTitle>
          <CardDescription className="text-muted-foreground">Create a new patient profile to get started.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="patientName">Your Name</Label>
            <Input
              id="patientName"
              type="text"
              placeholder="Enter your full name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="bg-input"
            />
          </div>
          <Button onClick={handleRegister} className="w-full btn-primary-apple">
            <PlusCircle className="h-4 w-4 mr-2" /> Register & Log In
          </Button>
          <Button variant="link" onClick={() => navigate('/patient-login')} className="w-full text-muted-foreground">
            Already have an account? Log In
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
