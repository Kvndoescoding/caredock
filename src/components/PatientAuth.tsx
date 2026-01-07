import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, PlusCircle } from 'lucide-react';

export const PatientAuth: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
        <Card className="card-style p-6 text-center">
          <CardHeader>
            <CardTitle className="text-3xl text-primary mb-2">New Patient Registration</CardTitle>
            <CardDescription className="text-muted-foreground">Create a new patient profile to get started with CareDock.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={() => navigate('/patient-register')} className="w-full btn-primary-apple">
              <PlusCircle className="h-4 w-4 mr-2" /> Register
            </Button>
          </CardContent>
        </Card>

        <Card className="card-style p-6 text-center">
          <CardHeader>
            <CardTitle className="text-3xl text-primary mb-2">Existing Patient Login</CardTitle>
            <CardDescription className="text-muted-foreground">Access your dashboard with your existing patient profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={() => navigate('/patient-login')} className="w-full btn-primary-apple">
              <User className="h-4 w-4 mr-2" /> Log In
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
