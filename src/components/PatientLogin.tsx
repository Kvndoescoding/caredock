import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppContext } from '../App';
import { toast } from 'sonner';
import { User } from 'lucide-react';
import { Label } from '@/components/ui/label';

export const PatientLogin: React.FC = () => {
  const { registeredPatients, loginPatient } = useAppContext();
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const navigate = useNavigate();

  const handleLogin = () => {
    if (selectedPatientId) {
      const success = loginPatient(selectedPatientId);
      if (success) {
        navigate('/patient');
      }
    } else {
      toast.error('Please select your patient profile to log in.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <Card className="card-style p-6 max-w-md w-full">
        <CardHeader>
          <CardTitle className="text-3xl text-primary mb-2">Log In as Existing Patient</CardTitle>
          <CardDescription className="text-muted-foreground">Select your profile to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="patientSelect">Select Patient</Label>
            <Select onValueChange={setSelectedPatientId} value={selectedPatientId}>
              <SelectTrigger id="patientSelect"> {/* Removed className="bg-input" */}
                <SelectValue placeholder="Select your patient profile" />
              </SelectTrigger>
              <SelectContent> {/* Removed className="card-style" */}
                <ScrollArea className="h-[200px]">
                  {registeredPatients.length === 0 ? (
                    <SelectItem value="no-patients" disabled>No patients registered yet</SelectItem>
                  ) : (
                    registeredPatients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name} (ID: {patient.id.substring(0, 8)}...)
                      </SelectItem>
                    ))
                  )}
                </ScrollArea>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleLogin} className="w-full btn-primary-apple">
            <User className="h-4 w-4 mr-2" /> Log In
          </Button>
          <Button variant="link" onClick={() => navigate('/patient-register')} className="w-full text-muted-foreground">
            Don't have an account? Register
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
