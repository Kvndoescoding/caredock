import React, { useState, createContext, useContext } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Home, Upload, Shield, User, Stethoscope, Lock, CheckCircle, XCircle, FileText, History, PlusCircle, Calendar as CalendarIcon, Bell, Trash2, Search, Star, Info, Globe, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { PatientAuth } from '@/components/PatientAuth';
import { PatientLogin } from '@/components/PatientLogin'; // Import new PatientLogin
import { PatientRegister } from '@/components/PatientRegister'; // Import new PatientRegister
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import './App.css';
import { PatientProfile, HealthRecord, AccessRequest, BlockchainEvent, DoctorProfile, Hospital, DoctorSlot, Booking, Notification } from './types';
import { PatientDoctorFilterQuiz } from './components/PatientDoctorFilterQuiz';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import MovingBackground from './components/MovingBackground'; // Import the new component
import FadeInOnScroll from './components/FadeInOnScroll'; // Import FadeInOnScroll

// --- Type Definitions ---
interface AppContextType {
  currentUserRole: 'patient' | 'doctor' | null;
  setCurrentUserRole: (role: 'patient' | 'doctor' | null) => void;
  currentPatientProfile: PatientProfile | null;
  setCurrentPatientProfile: (profile: PatientProfile | null) => void;
  registeredPatients: PatientProfile[];
  registerPatient: (name: string) => PatientProfile | null;
  loginPatient: (patientId: string) => boolean;
  registeredDoctors: DoctorProfile[];
  currentDoctorProfile: DoctorProfile | null;
  setCurrentDoctorProfile: (profile: DoctorProfile | null) => void;
  loginDoctor: (doctorId: string) => boolean;
  records: HealthRecord[];
  setRecords: React.Dispatch<React.SetStateAction<HealthRecord[]>>;
  accessRequests: AccessRequest[];
  setAccessRequests: React.Dispatch<React.SetStateAction<AccessRequest[]>>;
  blockchainLogs: BlockchainEvent[];
  addBlockchainEvent: (event: Omit<BlockchainEvent, 'id' | 'timestamp'>) => void;
  hospitals: Hospital[];
  doctorSlots: DoctorSlot[];
  setDoctorSlots: React.Dispatch<React.SetStateAction<DoctorSlot[]>>;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  bookSlot: (patientId: string, doctorId: string, slotId: string, hospitalId: string) => void;
  addDoctorSlot: (doctorId: string, date: string, time: string) => void;
  removeDoctorSlot: (slotId: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// --- Mock Blockchain Simulation ---
const mockBlockchain = (() => {
  let logs: BlockchainEvent[] = [];
  let eventIdCounter = 0;

  const addEvent = (event: Omit<BlockchainEvent, 'id' | 'timestamp'>) => {
    const newEvent: BlockchainEvent = {
      id: `block-${eventIdCounter++}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    logs = [...logs, newEvent];
    return newEvent;
  };

  const getLogs = () => logs;

  return { addEvent, getLogs };
})();

// --- Components ---

const Header: React.FC = () => {
  const { currentUserRole, setCurrentUserRole, currentPatientProfile, setCurrentPatientProfile, currentDoctorProfile, setCurrentDoctorProfile, notifications, markNotificationAsRead } = useAppContext();
  const navigate = useNavigate();

  const unreadNotifications = notifications.filter(n => !n.read && n.recipientId === (currentUserRole === 'doctor' && currentDoctorProfile ? currentDoctorProfile.id : ''));

  const handleLogout = () => {
    setCurrentUserRole(null);
    setCurrentPatientProfile(null);
    setCurrentDoctorProfile(null);
    navigate('/');
    toast.success('Logged out successfully!');
  };

  return (
    <header className="w-full p-4 bg-background/30 backdrop-blur-md border-b border-primary/20 flex justify-between items-center fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center space-x-2">
        <Shield className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">CareDock</h1>
      </div>
      <nav className="flex space-x-4">
        <Link to="/" className="text-foreground hover:text-primary transition-colors flex items-center">
          <Home className="h-4 w-4 mr-1" /> Home
        </Link>
        {currentPatientProfile && currentUserRole === 'patient' && (
          <Link to="/patient" className="text-foreground hover:text-primary transition-colors flex items-center">
            <User className="h-4 w-4 mr-1" /> Patient Dashboard
          </Link>
        )}
        {currentDoctorProfile && currentUserRole === 'doctor' && (
          <Link to="/doctor" className="text-foreground hover:text-primary transition-colors flex items-center relative">
            <Stethoscope className="h-4 w-4 mr-1" /> Doctor Dashboard
            {unreadNotifications.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {unreadNotifications.length}
              </span>
            )}
          </Link>
        )}
        <Link to="/blockchain" className="text-foreground hover:text-primary transition-colors flex items-center">
          <History className="h-4 w-4 mr-1" /> Blockchain Log
        </Link>
        {(currentUserRole || currentPatientProfile || currentDoctorProfile) && (
          <Button variant="ghost" onClick={handleLogout} className="text-foreground hover:text-primary transition-colors flex items-center">
            <Lock className="h-4 w-4 mr-1" /> Logout
          </Button>
        )}
      </nav>
    </header>
  );
};

const Footer: React.FC = () => (
  <footer className="w-full p-4 backdrop-blur-sm text-center text-sm text-muted-foreground fixed bottom-0 left-0 right-0 z-50"> {/* Removed bg-background/80, border-t, shadow-sm */}
    <p>&copy; {new Date().getFullYear()} CareDock. All rights reserved. Built with ChatAndBuild.</p>
  </footer>
);

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const handlePatientAccess = () => {
    navigate('/patient-auth'); // Navigate to the new PatientAuth entry point
  };

  const handleDoctorLogin = () => {
    navigate('/doctor');
  };

  return (
    <div className="flex flex-col items-center min-h-screen">
      <MovingBackground /> {/* Add the moving background here */}
      <section className="w-full py-20 md:py-32 text-center text-white relative overflow-hidden flex-grow flex items-center justify-center">
        <div className="max-w-5xl mx-auto px-4 relative z-10 hero-content-glass"> {/* Applied hero-content-glass */}
          <FadeInOnScroll>
            <h2 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight tracking-tight drop-shadow-md text-foreground">
              Your Health, Decentralized.
            </h2>
          </FadeInOnScroll>
          <FadeInOnScroll delay={200}>
            <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto opacity-90 font-bold text-foreground">
              Empowering patients with secure, transparent, and patient-controlled healthcare records on the blockchain.
            </p>
          </FadeInOnScroll>
          <FadeInOnScroll delay={400}>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Button onClick={handlePatientAccess} className="px-8 py-3 text-lg btn-primary-apple shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300">
                <User className="h-5 w-5 mr-2" /> I&#39;m a Patient
              </Button>
              <Button onClick={handleDoctorLogin} className="px-8 py-3 text-lg btn-secondary-apple shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300">
                <Stethoscope className="h-5 w-5 mr-2" /> I&#39;m a Doctor
              </Button>
            </div>
          </FadeInOnScroll>
        </div>
      </section>

      <div className="max-w-6xl w-full space-y-20 py-20 px-4 relative z-10">
        <FadeInOnScroll>
          <section className="card-style p-8">
            <h3 className="section-heading">The Problem with Traditional Healthcare</h3>
            <p className="section-description">
              Traditional healthcare systems suffer from fragmented, insecure, and inaccessible patient records. Patients lack control over their own data, and sharing records between providers is often cumbersome and prone to errors, leading to inefficient care and privacy concerns.
            </p>
            <div className="flex justify-center">
              <img
                src="https://images.pexels.com/photos/3985163/pexels-photo-3985163.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                alt="Fragmented healthcare records"
                className="rounded-xl shadow-lg max-w-full h-auto md:max-w-3xl"
              />
            </div>
          </section>
        </FadeInOnScroll>

        <FadeInOnScroll delay={200}>
          <section className="card-style p-8">
            <h3 className="section-heading">CareDock: Our Blockchain-Powered Solution</h3>
            <p className="section-description">
              CareDock leverages blockchain technology to create a decentralized, immutable, and patient-centric healthcare record system. Patients maintain full ownership and control, granting or revoking access to doctors and hospitals with a single click, all while ensuring every access event is securely logged on a transparent ledger.
            </p>
            <div className="flex justify-center">
              <img
                src="https://cdn.pixabay.com/photo/2021/12/12/07/24/doctor-6864472_1280.jpg"
                alt="Blockchain technology for healthcare"
                className="rounded-xl shadow-lg max-w-full h-auto md:max-w-3xl"
              />
            </div>
          </section>
        </FadeInOnScroll>

        <section>
          <FadeInOnScroll delay={400}>
            <h3 className="section-heading">Key Benefits of CareDock</h3>
          </FadeInOnScroll>
          <div className="grid md:grid-cols-3 gap-8">
            <FadeInOnScroll delay={500}>
              <Card className="feature-card">
                <CardHeader className="p-0 mb-4">
                  <Shield className="feature-icon" />
                  <CardTitle className="feature-title">Enhanced Security</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <CardDescription className="feature-description">
                    Records are encrypted and distributed across a decentralized network, making them highly resistant to breaches and unauthorized access.
                  </CardDescription>
                </CardContent>
              </Card>
            </FadeInOnScroll>
            <FadeInOnScroll delay={600}>
              <Card className="feature-card">
                <CardHeader className="p-0 mb-4">
                  <Lock className="feature-icon" />
                  <CardTitle className="feature-title">Patient Control</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <CardDescription className="feature-description">
                    Patients have ultimate authority over who accesses their data, with granular control and transparent consent mechanisms.
                  </CardDescription>
                </CardContent>
              </Card>
            </FadeInOnScroll>
            <FadeInOnScroll delay={700}>
              <Card className="feature-card">
                <CardHeader className="p-0 mb-4">
                  <History className="feature-icon" />
                  <CardTitle className="feature-title">Transparency & Auditability</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <CardDescription className="feature-description">
                    All record-sharing events are immutably logged on a blockchain, providing an auditable trail and proof-of-authentication.
                  </CardDescription>
                </CardContent>
              </Card>
            </FadeInOnScroll>
          </div>
        </section>

        <FadeInOnScroll delay={800}>
          <section className="card-style p-8">
            <h3 className="section-heading">How CareDock Works: A Simple Workflow</h3>
            <ol className="list-decimal list-inside text-left space-y-6 text-lg max-w-3xl mx-auto"> {/* Removed text-muted-foreground */}
              <li className="flex items-start">
                <span className="font-bold text-white text-2xl mr-3">1.</span> {/* Changed text-foreground to text-white */}
                <div>
                  <strong className="text-white">Patient Uploads Record:</strong> A patient securely uploads their health record to CareDock. {/* Added text-white */}
                  <p className="text-lg font-bold text-white mt-1">Your data is encrypted and stored on the decentralized network.</p>
                </div>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-white text-2xl mr-3">2.</span> {/* Changed text-foreground to text-white */}
                <div>
                  <strong className="text-white">Doctor Requests Access:</strong> A doctor or hospital requests access to a specific patient&#39;s record. {/* Added text-white */}
                  <p className="text-lg font-bold text-white mt-1">Requests are specific to a record and require patient consent.</p>
                </div>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-white text-2xl mr-3">3.</span> {/* Changed text-foreground to text-white */}
                <div>
                  <strong className="text-white">Patient Approves/Denies:</strong> The patient receives a notification and can approve or deny the access request with a single click. {/* Added text-white */}
                  <p className="text-lg font-bold text-white mt-1">You maintain full control over who sees your health information.</p>
                </div>
              </li>
              <li className="flex items-start">
                <span className="font-bold text-white text-2xl mr-3">4.</span> {/* Changed text-foreground to text-white */}
                <div>
                  <strong className="text-white">Doctor Gains Access:</strong> Upon approval, the doctor gains temporary, secure access to the record. All these steps are logged on our simulated blockchain. {/* Added text-white */}
                  <p className="text-lg font-bold text-white mt-1">Every access is transparently recorded for auditability.</p>
                </div>
              </li>
            </ol>
          </section>
        </FadeInOnScroll>
      </div>
    </div>
  );
};

const PatientDashboard: React.FC = () => {
  const {
    currentPatientProfile,
    records,
    setRecords,
    accessRequests,
    setAccessRequests,
    addBlockchainEvent,
    registeredDoctors,
    doctorSlots,
    hospitals,
    bookSlot,
    bookings
  } = useAppContext();
  const [file, setFile] = useState<File | null>(null);
  const [recordContent, setRecordContent] = useState<string>('');
  const [openConsentDialog, setOpenConsentDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null);

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const navigate = useNavigate();

  // Quiz states
  const [showDoctorQuiz, setShowDoctorQuiz] = useState(true);
  const [quizSpecialization, setQuizSpecialization] = useState<string>('');
  const [quizHospitalArea, setQuizHospitalArea] = useState<string>('');

  if (!currentPatientProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <Card className="card-style p-6 text-center">
          <CardTitle className="text-3xl text-primary mb-4">Access Denied</CardTitle>
          <CardDescription className="text-foreground">Please log in as a patient to view this dashboard.</CardDescription>
          <Button onClick={() => window.location.href = '/patient-auth'} className="mt-4 btn-primary-apple">Go to Patient Login/Register</Button>
        </Card>
      </div>
    );
  }

  const patientId = currentPatientProfile.id;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      const reader = new FileReader();
      reader.onload = (event) => {
        setRecordContent(event.target?.result as string);
      };
      reader.readAsText(e.target.files[0]);
    }
  };

  const handleRecordUpload = () => {
    if (file && recordContent) {
      const newRecord: HealthRecord = {
        id: `rec-${Date.now()}`,
        patientId: patientId,
        fileName: file.name,
        fileType: file.type,
        uploadDate: new Date().toISOString(),
        content: recordContent,
      };
      setRecords((prev) => [...prev, newRecord]);
      addBlockchainEvent({
        type: 'upload',
        details: { patientId, patientName: currentPatientProfile.name, recordId: newRecord.id, fileName: newRecord.fileName },
      });
      setFile(null);
      setRecordContent('');
      toast.success('Record uploaded successfully!');
    } else {
      toast.error('Please select a file to upload.');
    }
  };

  const handleConsent = (request: AccessRequest, approved: boolean) => {
    setAccessRequests((prev) =>
      prev.map((req) =>
        req.id === request.id ? { ...req, status: approved ? 'approved' : 'denied' } : req
      )
    );
    addBlockchainEvent({
      type: approved ? 'access_approved' : 'access_denied',
      details: {
        patientId: request.patientId,
        doctorId: request.doctorId,
        recordId: request.recordId,
        status: approved ? 'approved' : 'denied',
      },
    });
    toast.success(`Access ${approved ? 'approved' : 'denied'} for ${request.doctorName}.`);
    setOpenConsentDialog(false);
    setSelectedRequest(null);
  };

  const handleBookSlot = () => {
    if (!selectedDoctorId || !selectedSlotId) {
      toast.error('Please select a doctor and an available slot.');
      return;
    }

    const doctor = registeredDoctors.find(d => d.id === selectedDoctorId);
    const slot = doctorSlots.find(s => s.id === selectedSlotId && s.status === 'available');

    if (doctor && slot) {
      bookSlot(patientId, doctor.id, slot.id, doctor.hospitalId);
      toast.success(`Appointment booked with ${doctor.name} at ${slot.date} ${slot.time}!`);
      setSelectedDoctorId('');
      setSelectedSlotId('');
    } else {
      toast.error('Selected doctor or slot not found or unavailable.');
    }
  };

  const handleQuizSubmit = (specialization: string, hospitalArea: string) => {
    setQuizSpecialization(specialization);
    setQuizHospitalArea(hospitalArea);
    setShowDoctorQuiz(false);
    toast.success('Doctors filtered based on your preferences!');
  };

  const handleResetFilters = () => {
    setQuizSpecialization('');
    setQuizHospitalArea('');
    setSelectedDoctorId(''); // Clear selected doctor when resetting filters
    setSelectedSlotId(''); // Clear selected slot when resetting filters
    setShowDoctorQuiz(true);
    toast.info('Filters reset. Please answer the quiz again.');
  };

  const pendingRequests = accessRequests.filter(req => req.patientId === patientId && req.status === 'pending');
  const approvedRecords = records.filter(record =>
    accessRequests.some(req => req.recordId === record.id && req.status === 'approved' && req.patientId === patientId)
  );
  const patientBookings = bookings.filter(b => b.patientId === patientId);

  const hospitalAreas = Array.from(new Set(hospitals.map(h => h.area)));

  const filteredDoctors = registeredDoctors.filter(doctor => {
    const doctorHospital = hospitals.find(h => h.id === doctor.hospitalId);
    const matchesSpecialization = quizSpecialization ? doctor.specialization === quizSpecialization : true;
    const matchesHospitalArea = quizHospitalArea ? doctorHospital?.area === quizHospitalArea : true;
    return matchesSpecialization && matchesHospitalArea;
  });

  const availableDoctorsWithSlots = filteredDoctors
    .map(doctor => {
      const hospital = hospitals.find(h => h.id === doctor.hospitalId);
      const availableSlots = doctorSlots.filter(
        slot => slot.doctorId === doctor.id && slot.status === 'available' && new Date(`${slot.date}T${slot.time}`) > new Date()
      ).sort((a, b) => new Date(`${a.date}T${b.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
      return { doctor, hospital, availableSlots };
    }).filter(item => item.availableSlots.length > 0);

  const selectedDoctor = registeredDoctors.find(d => d.id === selectedDoctorId);
  const selectedDoctorHospital = selectedDoctor ? hospitals.find(h => h.id === selectedDoctor.hospitalId) : null;
  const availableSlotsForSelectedDoctor = doctorSlots.filter(
    slot => slot.doctorId === selectedDoctorId && slot.status === 'available' && new Date(`${slot.date}T${slot.time}`) > new Date()
  ).sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());


  return (
    <div className="flex flex-col items-center p-8">
      <div className="max-w-4xl w-full space-y-8">
        <h2 className="text-4xl font-bold text-primary text-center mb-8">Patient Dashboard: {currentPatientProfile.name}</h2>

        {showDoctorQuiz ? (
          <PatientDoctorFilterQuiz
            specializations={specializations}
            hospitalAreas={hospitalAreas}
            onSubmit={handleQuizSubmit}
            onCancel={() => setShowDoctorQuiz(false)} // Allow patient to skip quiz
          />
        ) : (
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="dashboard-section-title">Book an Appointment</CardTitle>
              <CardDescription className="dashboard-section-description">
                Find and book available consultation slots with doctors.
                {quizSpecialization && <span className="ml-2">Filtered by: <b className="text-primary">{quizSpecialization}</b></span>}
                {quizHospitalArea && <span className="ml-2">Area: <b className="text-primary">{quizHospitalArea}</b></span>}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="doctorSelectBooking">Select Doctor</Label>
                <Select onValueChange={setSelectedDoctorId} value={selectedDoctorId}>
                  <SelectTrigger id="doctorSelectBooking" className="select-trigger">
                    <SelectValue placeholder="Select a doctor" />
                  </SelectTrigger>
                  <SelectContent className="select-content">
                    <ScrollArea className="h-[200px]">
                      {availableDoctorsWithSlots.length === 0 ? (
                        <SelectItem value="no-doctors" disabled>No doctors with available slots matching your criteria</SelectItem>
                      ) : (
                        availableDoctorsWithSlots.map(({ doctor, hospital }) => (
                          <SelectItem key={doctor.id} value={doctor.id}>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={doctor.imageUrl} alt={doctor.name} />
                                <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              {doctor.name} ({doctor.specialization}, {hospital?.name}) - ${doctor.price.toFixed(2)}
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </ScrollArea>
                  </SelectContent>
                </Select>
              </div>

              {selectedDoctorId && selectedDoctorHospital && selectedDoctor && (
                <div className="space-y-2 p-3 bg-transparent border-none">
                  <p className="text-sm text-muted-foreground flex items-center"><Briefcase className="h-4 w-4 mr-2 text-primary" /> Hospital: {selectedDoctorHospital.name}, {selectedDoctorHospital.location}</p>
                  <p className="text-sm text-muted-foreground flex items-center"><Info className="h-4 w-4 mr-2 text-primary" /> Description: {selectedDoctor.description}</p>
                  <p className="text-sm text-foreground font-semibold flex items-center"><Star className="h-4 w-4 mr-2 text-primary" /> Consultation Price: <span className="text-primary ml-1">${selectedDoctor.price.toFixed(2)}</span></p>
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="slotSelectBooking">Select Available Slot</Label>
                <Select onValueChange={setSelectedSlotId} value={selectedSlotId}>
                  <SelectTrigger id="slotSelectBooking" className="select-trigger">
                    <SelectValue placeholder="Select a slot" />
                  </SelectTrigger>
                  <SelectContent className="select-content">
                    <ScrollArea className="h-[200px]">
                      {availableSlotsForSelectedDoctor.length === 0 ? (
                        <SelectItem value="no-slots" disabled>
                          {selectedDoctorId ? 'No available slots for this doctor' : 'Select a doctor first'}
                        </SelectItem>
                      ) : (
                        availableSlotsForSelectedDoctor.map((slot) => (
                          <SelectItem key={slot.id} value={slot.id}>
                            {format(new Date(`${slot.date}T${slot.time}`), 'PPPp')}
                          </SelectItem>
                        ))
                      )}
                    </ScrollArea>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={handleBookSlot} className="flex-grow btn-primary-apple">
                  <CalendarIcon className="h-4 w-4 mr-2" /> Book Appointment
                </Button>
                <Button variant="outline" onClick={handleResetFilters} className="flex-grow btn-secondary-apple">
                  <Search className="h-4 w-4 mr-2" /> Retake Quiz / Reset Filters
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Your Booked Appointments</CardTitle>
            <CardDescription className="dashboard-section-description">View your upcoming and past appointments.</CardDescription>
          </CardHeader>
          <CardContent>
            {patientBookings.length === 0 ? (
              <p className="text-muted-foreground">No appointments booked yet.</p>
            ) : (
              <ul className="space-y-3">
                {patientBookings.map((booking) => {
                  const doctor = registeredDoctors.find(d => d.id === booking.doctorId);
                  const hospital = hospitals.find(h => h.id === booking.hospitalId);
                  const slot = doctorSlots.find(s => s.id === booking.slotId);
                  return (
                    <li key={booking.id} className="dashboard-list-item">
                      <div className="dashboard-list-item-content">
                        <p className="font-medium text-foreground flex items-center">
                          <Stethoscope className="h-4 w-4 mr-2 text-primary" /> {doctor?.name} at {hospital?.name}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center mt-1">
                          <CalendarIcon className="h-4 w-4 mr-2" /> {slot ? format(new Date(`${slot.date}T${slot.time}`), 'PPPp') : 'Date/Time N/A'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Booked on: {format(new Date(booking.bookingDate), 'PP')}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Upload Health Record</CardTitle>
            <CardDescription className="dashboard-section-description">Securely upload your medical documents.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input type="file" onChange={handleFileUpload} className="input" />
            <Button onClick={handleRecordUpload} className="w-full btn-primary-apple">
              <Upload className="h-4 w-4 mr-2" /> Upload Record
            </Button>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Your Health Records</CardTitle>
            <CardDescription className="dashboard-section-description">View your uploaded records.</CardDescription>
          </CardHeader>
          <CardContent>
            {records.filter(r => r.patientId === patientId).length === 0 ? (
              <p className="text-muted-foreground">No records uploaded yet.</p>
            ) : (
              <ul className="space-y-3">
                {records.filter(r => r.patientId === patientId).map((record) => (
                  <li key={record.id} className="dashboard-list-item">
                    <div className="dashboard-list-item-content">
                      <span className="font-medium text-foreground flex items-center"><FileText className="h-4 w-4 mr-2 text-primary" /> {record.fileName}</span>
                      <span className="text-sm text-muted-foreground mt-1">{new Date(record.uploadDate).toLocaleDateString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Access Requests</CardTitle>
            <CardDescription className="dashboard-section-description">Manage requests from doctors/hospitals.</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <p className="text-muted-foreground">No pending access requests.</p>
            ) : (
              <ul className="space-y-3">
                {pendingRequests.map((request) => (
                  <li key={request.id} className="dashboard-list-item">
                    <div className="dashboard-list-item-content">
                      <p className="font-medium text-foreground flex items-center">
                        <Stethoscope className="h-4 w-4 mr-2 text-primary" /> {request.doctorName} requests access to &quot;<span className="font-semibold">{request.recordFileName}</span>&quot;
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">Requested on: {new Date(request.requestDate).toLocaleDateString()}</p>
                    </div>
                    <div className="dashboard-list-item-actions">
                      <Button
                        className="bg-primary hover:bg-primary/90 text-white" // Changed from bg-apple-green to bg-primary
                        onClick={() => {
                          setSelectedRequest(request);
                          setOpenConsentDialog(true);
                        }}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleConsent(request, false)}
                      >
                        <XCircle className="h-4 w-4 mr-1" /> Deny
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Approved Records for Doctors</CardTitle>
            <CardDescription className="dashboard-section-description">Records you have approved for doctor access.</CardDescription>
          </CardHeader>
          <CardContent>
            {approvedRecords.length === 0 ? (
              <p className="text-muted-foreground">No records approved for access yet.</p>
            ) : (
              <ul className="space-y-3">
                {approvedRecords.map((record) => (
                  <li key={record.id} className="dashboard-list-item">
                    <div className="dashboard-list-item-content">
                      <span className="font-medium text-foreground flex items-center"><FileText className="h-4 w-4 mr-2 text-primary" /> {record.fileName}</span>
                      <span className="text-sm text-muted-foreground mt-1">
                        Approved for: {accessRequests.filter(req => req.recordId === record.id && req.status === 'approved').map(req => req.doctorName).join(', ')}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedRequest && (
        <Dialog open={openConsentDialog} onOpenChange={setOpenConsentDialog}>
          <DialogContent className="dialog-content sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Approve Access Request</DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Do you approve {selectedRequest.doctorName} to access your record &quot;<span className="font-semibold">{selectedRequest.recordFileName}</span>&quot;?
            </DialogDescription>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenConsentDialog(false)}>Cancel</Button>
              <Button onClick={() => handleConsent(selectedRequest, true)} className="btn-primary-apple">Approve</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

const DoctorDashboard: React.FC = () => {
  const {
    registeredPatients,
    registeredDoctors,
    currentDoctorProfile,
    setCurrentDoctorProfile,
    loginDoctor,
    records,
    setRecords,
    accessRequests,
    setAccessRequests,
    addBlockchainEvent,
    setCurrentUserRole,
    doctorSlots,
    addDoctorSlot,
    removeDoctorSlot,
    bookings,
    notifications,
    markNotificationAsRead,
    hospitals
  } = useAppContext();

  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [viewingRecord, setViewingRecord] = useState<HealthRecord | null>(null);
  const [openRecordDialog, setOpenRecordDialog] = useState(false);
  const [selectedDoctorLoginId, setSelectedDoctorLoginId] = useState<string>('');
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [recordContentToUpload, setRecordContentToUpload] = useState<string>('');
  const [patientForNewRecord, setPatientForNewRecord] = useState<string>('');

  const [newSlotDate, setNewSlotDate] = useState<Date | undefined>(undefined);
  const [newSlotTime, setNewSlotTime] = useState<string>('');

  React.useEffect(() => {
    if (currentDoctorProfile) {
      setCurrentUserRole('doctor');
    } else {
      setCurrentUserRole(null);
    }
  }, [currentDoctorProfile, setCurrentUserRole]);

  const handleDoctorLogin = () => {
    if (selectedDoctorLoginId) {
      loginDoctor(selectedDoctorLoginId);
      toast.success(`Logged in as ${registeredDoctors.find(d => d.id === selectedDoctorLoginId)?.name}!`);
    } else {
      toast.error('Please select a doctor to log in.');
    }
  };

  if (!currentDoctorProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <Card className="card-style p-6 text-center max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-3xl text-primary mb-4">Doctor Access</CardTitle>
            <CardDescription className="text-muted-foreground">Please select your doctor profile to proceed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="doctorSelect">Select Doctor</Label>
              <Select onValueChange={setSelectedDoctorLoginId} value={selectedDoctorLoginId}>
                <SelectTrigger id="doctorSelect" className="select-trigger">
                  <SelectValue placeholder="Select your doctor profile" />
                </SelectTrigger>
                <SelectContent className="select-content">
                  <ScrollArea className="h-[200px]">
                    {registeredDoctors.length === 0 ? (
                      <SelectItem value="no-doctors" disabled>No doctors registered yet</SelectItem>
                    ) : (
                      registeredDoctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={doctor.imageUrl} alt={doctor.name} />
                              <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            {doctor.name} ({doctor.specialization}) - ${doctor.price.toFixed(2)}
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </ScrollArea>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleDoctorLogin} className="w-full btn-primary-apple">
              Log In as Doctor
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const doctorId = currentDoctorProfile.id;
  const doctorName = currentDoctorProfile.name;
  const doctorHospital = hospitals.find(h => h.id === currentDoctorProfile.hospitalId);

  const selectedPatient = registeredPatients.find(p => p.id === selectedPatientId);
  const availableRecords = records.filter(record => record.patientId === selectedPatientId);

  const handleRequestAccess = () => {
    if (!selectedPatientId) {
      toast.error('Please select a patient.');
      return;
    }
    if (!selectedRecordId) {
      toast.error('Please select a record.');
      return;
    }

    const recordToRequest = records.find(r => r.id === selectedRecordId);
    if (recordToRequest) {
      const newRequest: AccessRequest = {
        id: `req-${Date.now()}`,
        patientId: selectedPatientId,
        doctorId: doctorId,
        doctorName: doctorName,
        recordId: selectedRecordId,
        recordFileName: recordToRequest.fileName,
        status: 'pending',
        requestDate: new Date('2024-07-20T14:30:00Z').toISOString(),
      };
      setAccessRequests((prev) => [...prev, newRequest]);
      addBlockchainEvent({
        type: 'request',
        details: { doctorId: doctorId, doctorName: doctorName, patientId: selectedPatientId, patientName: selectedPatient?.name, recordId: selectedRecordId },
      });
      toast.success(`Access request sent for record "${recordToRequest.fileName}" for patient ${selectedPatient?.name}.`);
      setSelectedRecordId('');
    } else {
      toast.error('Selected record not found.');
    }
  };

  const handleViewRecord = (record: HealthRecord) => {
    const hasAccess = accessRequests.some(
      req => req.doctorId === doctorId && req.recordId === record.id && req.status === 'approved'
    );
    if (hasAccess) {
      setViewingRecord(record);
      setOpenRecordDialog(true);
      toast.success(`Viewing record: ${record.fileName}`);
    } else {
      toast.error('Access denied. Patient has not approved this record.');
    }
  };

  const handleFileToUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileToUpload(e.target.files[0]);
      const reader = new FileReader();
      reader.onload = (event) => {
        setRecordContentToUpload(event.target?.result as string);
      };
      reader.readAsText(e.target.files[0]);
    }
  };

  const handleDoctorRecordUpload = () => {
    if (!patientForNewRecord) {
      toast.error('Please select a patient for the new record.');
      return;
    }
    if (!fileToUpload || !recordContentToUpload) {
      toast.error('Please select a file to upload.');
      return;
    }

    const patientProfile = registeredPatients.find(p => p.id === patientForNewRecord);
    if (!patientProfile) {
      toast.error('Selected patient not found.');
      return;
    }

    const hasApprovedAccessToPatient = accessRequests.some(
      req => req.doctorId === doctorId && req.patientId === patientForNewRecord && req.status === 'approved'
    );

    if (!hasApprovedAccessToPatient) {
      toast.error('Access denied. Patient has not approved access for you to add records.');
      return;
    }

    const newRecord: HealthRecord = {
      id: `rec-${Date.now()}`,
      patientId: patientForNewRecord,
      fileName: fileToUpload.name,
      fileType: fileToUpload.type,
      uploadDate: new Date().toISOString(),
      content: recordContentToUpload,
    };
    setRecords((prev) => [...prev, newRecord]);
    addBlockchainEvent({
      type: 'upload',
      details: {
        patientId: patientForNewRecord,
        patientName: patientProfile.name,
        doctorId: doctorId,
        doctorName: doctorName,
        recordId: newRecord.id,
        fileName: newRecord.fileName,
        uploadedBy: 'doctor',
      },
    });
    setFileToUpload(null);
    setRecordContentToUpload('');
    setPatientForNewRecord('');
    toast.success(`New record "${newRecord.fileName}" uploaded for patient ${patientProfile.name} by ${doctorName}!`);
  };

  const handleAddSlot = () => {
    if (!newSlotDate || !newSlotTime) {
      toast.error('Please select both date and time for the new slot.');
      return;
    }
    const formattedDate = format(newSlotDate, 'yyyy-MM-dd');
    addDoctorSlot(doctorId, formattedDate, newSlotTime);
    toast.success(`New slot added for ${formattedDate} at ${newSlotTime}!`);
    setNewSlotDate(undefined);
    setNewSlotTime('');
  };

  const handleRemoveSlot = (slotId: string) => {
    removeDoctorSlot(slotId);
    toast.success('Slot removed successfully!');
  };

  const doctorApprovedRecords = records.filter(record =>
    accessRequests.some(req => req.recordId === record.id && req.status === 'approved' && req.doctorId === doctorId)
  );

  const patientsWithApprovedAccess = registeredPatients.filter(patient =>
    accessRequests.some(req => req.patientId === patient.id && req.doctorId === doctorId && req.status === 'approved')
  );

  const doctorsSlots = doctorSlots.filter(s => s.doctorId === doctorId).sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateA.getTime() - dateB.getTime();
  });

  const doctorBookings = bookings.filter(b => b.doctorId === doctorId);
  const doctorNotifications = notifications.filter(n => n.recipientId === doctorId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="flex flex-col items-center p-8">
      <div className="max-w-4xl w-full space-y-8">
        <h2 className="text-4xl font-bold text-primary text-center mb-8">Doctor Dashboard: {currentDoctorProfile.name}</h2>
        {doctorHospital && (
          <p className="text-lg text-muted-foreground text-center mb-8">
            Working at: {doctorHospital.name}, {doctorHospital.location} ({doctorHospital.area})
          </p>
        )}

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">My Profile</CardTitle>
            <CardDescription className="dashboard-section-description">Details about your professional profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={currentDoctorProfile.imageUrl} alt={currentDoctorProfile.name} />
                <AvatarFallback className="text-4xl">{currentDoctorProfile.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-2xl font-semibold text-foreground">Dr. {currentDoctorProfile.name}</p>
                <p className="text-lg text-muted-foreground">{currentDoctorProfile.specialization}</p>
              </div>
            </div>
            <Separator />
            <p className="text-foreground flex items-center"><strong><Info className="h-4 w-4 mr-2 text-primary" /> Description:</strong> {currentDoctorProfile.description}</p>
            <p className="text-foreground flex items-center"><strong><Star className="h-4 w-4 mr-2 text-primary" /> Consultation Price:</strong> <span className="text-primary ml-1">${currentDoctorProfile.price.toFixed(2)}</span></p>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Notifications</CardTitle>
            <CardDescription className="dashboard-section-description">Important updates and new bookings.</CardDescription>
          </CardHeader>
          <CardContent>
            {doctorNotifications.length === 0 ? (
              <p className="text-muted-foreground">No notifications.</p>
            ) : (
              <ul className="space-y-3">
                {doctorNotifications.map((notification) => (
                  <li key={notification.id} className={cn("p-4 dashboard-list-item-no-border flex justify-between items-center", !notification.read && "bg-primary/10 border-l-4 border-primary")}>
                    <div className="dashboard-list-item-content">
                      <p className="font-medium text-foreground flex items-center"><Bell className="h-4 w-4 mr-2 text-primary" /> {notification.message}</p>
                      <p className="text-sm text-muted-foreground mt-1">{format(new Date(notification.timestamp), 'PPPp')}</p>
                    </div>
                    {!notification.read && (
                      <Button variant="ghost" size="sm" onClick={() => markNotificationAsRead(notification.id)}>
                        Mark as Read
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Manage My Slots</CardTitle>
            <CardDescription className="dashboard-section-description">Add or remove your available consultation slots.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="grid gap-2 flex-grow">
                <Label htmlFor="newSlotDate">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal select-trigger",
                        !newSlotDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {newSlotDate ? format(newSlotDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="popover-content w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={newSlotDate}
                      onSelect={setNewSlotDate}
                      initialFocus
                      className="calendar"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="grid gap-2 w-full md:w-auto">
                <Label htmlFor="newSlotTime">Time</Label>
                <Input
                  id="newSlotTime"
                  type="time"
                  value={newSlotTime}
                  onChange={(e) => setNewSlotTime(e.target.value)}
                  className="input"
                />
              </div>
              <Button onClick={handleAddSlot} className="w-full md:w-auto btn-primary-apple">
                <PlusCircle className="h-4 w-4 mr-2" /> Add Slot
              </Button>
            </div>

            <Separator className="my-6" />

            <h3 className="text-xl font-semibold text-foreground">Your Current Slots</h3>
            {doctorsSlots.length === 0 ? (
              <p className="text-muted-foreground">No slots added yet.</p>
            ) : (
              <ul className="space-y-3">
                {doctorsSlots.map((slot) => (
                  <li key={slot.id} className="dashboard-list-item">
                    <div className="dashboard-list-item-content">
                      <p className="font-medium text-foreground flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-2 text-primary" /> {format(new Date(`${slot.date}T${slot.time}`), 'PPPp')}
                      </p>
                      <p className={cn("text-sm mt-1 flex items-center", slot.status === 'available' ? 'text-apple-green' : 'text-destructive')}>
                        <Info className="h-4 w-4 mr-2" /> Status: {slot.status.charAt(0).toUpperCase() + slot.status.slice(1)}
                        {slot.status === 'booked' && slot.patientId && (
                          <span> (Patient: {registeredPatients.find(p => p.id === slot.patientId)?.name})</span>
                        )}
                      </p>
                    </div>
                    {slot.status === 'available' && (
                      <Button variant="destructive" size="sm" onClick={() => handleRemoveSlot(slot.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">My Appointments</CardTitle>
            <CardDescription className="dashboard-section-description">View your booked consultations.</CardDescription>
          </CardHeader>
          <CardContent>
            {doctorBookings.length === 0 ? (
              <p className="text-muted-foreground">No appointments booked with you yet.</p>
            ) : (
              <ul className="space-y-3">
                {doctorBookings.map((booking) => {
                  const patient = registeredPatients.find(p => p.id === booking.patientId);
                  const slot = doctorSlots.find(s => s.id === booking.slotId);
                  return (
                    <li key={booking.id} className="dashboard-list-item">
                      <div className="dashboard-list-item-content">
                        <p className="font-medium text-foreground flex items-center">
                          <User className="h-4 w-4 mr-2 text-primary" /> Patient: {patient?.name}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center mt-1">
                          <CalendarIcon className="h-4 w-4 mr-2" /> {slot ? format(new Date(`${slot.date}T${slot.time}`), 'PPPp') : 'Date/Time N/A'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Booked on: {format(new Date(booking.bookingDate), 'PP')}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Request Patient Record Access</CardTitle>
            <CardDescription className="dashboard-section-description">Request access to a patient&#39;s health records.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="patientSelect">Select Patient</Label>
              <Select onValueChange={setSelectedPatientId} value={selectedPatientId}>
                <SelectTrigger id="patientSelect" className="select-trigger">
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent className="select-content">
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
            <div className="grid gap-2">
              <Label htmlFor="recordSelect">Select Record</Label>
              <Select onValueChange={setSelectedRecordId} value={selectedRecordId}>
                <SelectTrigger id="recordSelect" className="select-trigger">
                  <SelectValue placeholder="Select a record" />
                </SelectTrigger>
                <SelectContent className="select-content">
                  <ScrollArea className="h-[200px]">
                    {availableRecords.length === 0 ? (
                      <SelectItem value="no-records" disabled>
                        {selectedPatientId ? 'No records found for this patient' : 'Select a patient first'}
                      </SelectItem>
                    ) : (
                      availableRecords.map((record) => (
                        <SelectItem key={record.id} value={record.id}>
                          {record.fileName} ({new Date(record.uploadDate).toLocaleDateString()})
                        </SelectItem>
                      ))
                    )}
                  </ScrollArea>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleRequestAccess} className="w-full btn-primary-apple">
              <FileText className="h-4 w-4 mr-2" /> Request Access
            </Button>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Records with Approved Access</CardTitle>
            <CardDescription className="dashboard-section-description">View records you have been granted access to.</CardDescription>
          </CardHeader>
          <CardContent>
            {doctorApprovedRecords.length === 0 ? (
              <p className="text-muted-foreground">No records with approved access yet.</p>
            ) : (
              <ul className="space-y-3">
                {doctorApprovedRecords.map((record) => (
                  <li key={record.id} className="dashboard-list-item">
                    <div className="dashboard-list-item-content">
                      <span className="font-medium text-foreground flex items-center"><FileText className="h-4 w-4 mr-2 text-primary" /> {record.fileName}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleViewRecord(record)}>
                      View Record
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Add New Record for Patient</CardTitle>
            <CardDescription className="dashboard-section-description">Upload new health records for patients you have approved access to.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="patientForNewRecord">Select Patient</Label>
              <Select onValueChange={setPatientForNewRecord} value={patientForNewRecord}>
                <SelectTrigger id="patientForNewRecord" className="select-trigger">
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent className="select-content">
                  <ScrollArea className="h-[200px]">
                    {patientsWithApprovedAccess.length === 0 ? (
                      <SelectItem value="no-patients" disabled>No patients with approved access</SelectItem>
                    ) : (
                      patientsWithApprovedAccess.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name} (ID: {patient.id.substring(0, 8)}...)
                        </SelectItem>
                      ))
                    )}
                  </ScrollArea>
                </SelectContent>
              </Select>
            </div>
            <Input type="file" onChange={handleFileToUploadChange} className="input" />
            <Button onClick={handleDoctorRecordUpload} className="w-full btn-primary-apple">
              <PlusCircle className="h-4 w-4 mr-2" /> Add New Record
            </Button>
          </CardContent>
        </Card>
      </div>

      {viewingRecord && (
        <Dialog open={openRecordDialog} onOpenChange={setOpenRecordDialog}>
          <DialogContent className="dialog-content sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{viewingRecord.fileName}</DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Uploaded on: {new Date(viewingRecord.uploadDate).toLocaleDateString()}
            </DialogDescription>
            <div className="p-4 bg-transparent border-none overflow-auto max-h-[400px] text-foreground">
              <pre className="whitespace-pre-wrap">{viewingRecord.content}</pre>
            </div>
            <DialogFooter>
              <Button onClick={() => setOpenRecordDialog(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

const BlockchainLogViewer: React.FC = () => {
  const { blockchainLogs } = useAppContext();

  return (
    <div className="flex flex-col items-center p-8">
      <div className="max-w-4xl w-full space-y-8">
        <h2 className="text-4xl font-bold text-primary text-center mb-8">Blockchain Event Log</h2>
        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="dashboard-section-title">Immutable Event History</CardTitle>
            <CardDescription className="dashboard-section-description">All record-sharing events are logged here.</CardDescription>
          </CardHeader>
          <CardContent>
            {blockchainLogs.length === 0 ? (
              <p className="text-muted-foreground">No blockchain events yet.</p>
            ) : (
              <ul className="space-y-4">
                {blockchainLogs.map((event) => (
                  <li key={event.id} className="p-4 dashboard-list-item-no-border">
                    <p className="font-medium text-foreground">
                      <span className="text-primary mr-2">[{new Date(event.timestamp).toLocaleString()}]</span>
                      <span className="uppercase">{event.type.replace(/_/g, ' ')}</span>
                    </p>
                    <pre className="text-sm text-muted-foreground whitespace-pre-wrap mt-2">
                      {JSON.stringify(event.details, null, 2)}
                    </pre>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// --- Realistic Name Generation ---
const patientFirstNames = [
  'Alice', 'Bob', 'Charlie', 'Diana', 'Ethan', 'Fiona', 'George', 'Hannah', 'Ivan', 'Julia',
  'Kevin', 'Laura', 'Michael', 'Nora', 'Oscar', 'Penny', 'Quinn', 'Rachel', 'Sam', 'Tina',
  'Uma', 'Victor', 'Wendy', 'Xavier', 'Yara', 'Zack', 'Grace', 'Henry', 'Isabel', 'Jack',
  'Karen', 'Liam', 'Mia', 'Noah', 'Olivia', 'Peter', 'Queenie', 'Ryan', 'Sophia', 'Thomas',
  'Violet', 'William', 'Chloe', 'Daniel', 'Ella', 'Frank', 'Gabriella', 'Harry', 'Ivy', 'Jacob'
];
const patientLastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

const doctorFirstNames = [
  'Emily', 'James', 'Sarah', 'David', 'Jessica', 'Robert', 'Megan', 'John', 'Ashley', 'William',
  'Olivia', 'Daniel', 'Sophia', 'Joseph', 'Ava', 'Michael', 'Isabella', 'Christopher', 'Mia', 'Andrew',
  'Abigail', 'Matthew', 'Elizabeth', 'Joshua', 'Chloe', 'Nicholas', 'Ella', 'Anthony', 'Grace', 'Ryan'
];
const doctorLastNames = [
  'Chen', 'Lim', 'Tan', 'Wong', 'Lee', 'Goh', 'Chua', 'Koh', 'Ng', 'Tay',
  'Ho', 'Teo', 'Ang', 'Yeo', 'Pang', 'Sim', 'Low', 'Toh', 'Foo', 'Chan',
  'Raj', 'Kumar', 'Singh', 'Devi', 'Pillai', 'Lim', 'Tan', 'Wong', 'Lee', 'Goh'
];

const doctorDescriptions = [
  "Dedicated to providing comprehensive patient care with a focus on preventive medicine and patient education.",
  "Experienced in diagnosing and treating a wide range of conditions, committed to improving patient outcomes.",
  "Specializing in innovative surgical techniques and personalized treatment plans for complex cases.",
  "Passionate about community health, offering empathetic and accessible medical services to all.",
  "A leader in medical research, bringing cutting-edge treatments and therapies to clinical practice.",
  "Known for a gentle approach and clear communication, ensuring patients feel comfortable and informed.",
  "Expert in chronic disease management, helping patients achieve a better quality of life through tailored care.",
  "Focused on holistic wellness, integrating conventional and complementary therapies for optimal health.",
  "Highly skilled in emergency medicine, providing critical care with precision and compassion.",
  "Committed to continuous learning and applying the latest medical advancements for superior patient care."
];

const maleDoctorImages = [
  'https://images.pexels.com/photos/4173251/pexels-photo-4173251.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Doctor with stethoscope
  'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor smiling
  'https://images.pexels.com/photos/4021779/pexels-photo-4021779.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor in scrubs
  'https://images.pexels.com/photos/4226201/pexels-photo-4226201.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor looking at camera
  'https://images.pexels.com/photos/4167544/pexels-photo-4167544.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor in clinic
  'https://images.pexels.com/photos/4021775/pexels-photo-4021775.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor with glasses
  'https://images.pexels.com/photos/4173239/pexels-photo-4173239.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor in consultation
  'https://images.pexels.com/photos/4173241/pexels-photo-4173241.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor portrait
  'https://images.pexels.com/photos/4173254/pexels-photo-4173254.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor in hospital
  'https://images.pexels.com/photos/4173252/pexels-photo-4173252.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Male doctor with patient
];

const femaleDoctorImages = [
  'https://images.pexels.com/photos/4173235/pexels-photo-4173235.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor smiling
  'https://images.pexels.com/photos/4173253/pexels-photo-4173253.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor with clipboard
  'https://images.pexels.com/photos/4173237/pexels-photo-4173237.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor in lab coat
  'https://images.pexels.pexels.com/photos/4173240/pexels-photo-4173240.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor portrait
  'https://images.pexels.com/photos/4173242/pexels-photo-4173242.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor in hospital setting
  'https://images.pexels.com/photos/4173243/pexels-photo-4173243.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor with patient
  'https://images.pexels.com/photos/4173244/pexels-photo-4173244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor consulting
  'https://images.pexels.com/photos/4173245/pexels-photo-4173245.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor looking at camera
  'https://images.pexels.com/photos/4173246/pexels-photo-4173246.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor in office
  'https://images.pexels.com/photos/4173247/pexels-photo-4173247.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', // Female doctor with tablet
];

const usedPatientNames = new Set<string>();
const usedDoctorNames = new Set<string>();
const usedMaleDoctorImageUrls = new Set<string>();
const usedFemaleDoctorImageUrls = new Set<string>();

const generateUniqueName = (type: 'patient' | 'doctor'): string => {
  let firstNameList: string[];
  let lastNameList: string[];
  let usedNamesSet: Set<string>;

  if (type === 'patient') {
    firstNameList = patientFirstNames;
    lastNameList = patientLastNames;
    usedNamesSet = usedPatientNames;
  } else { // type === 'doctor'
    firstNameList = doctorFirstNames;
    lastNameList = doctorLastNames;
    usedNamesSet = usedDoctorNames;
  }

  let newName: string;
  let attempts = 0;
  const maxAttempts = 1000; // Prevent infinite loops for very small name pools

  do {
    const randomFirstName = firstNameList[Math.floor(Math.random() * firstNameList.length)];
    const randomLastName = lastNameList[Math.floor(Math.random() * lastNameList.length)];
    newName = `${type === 'doctor' ? 'Dr. ' : ''}${randomFirstName} ${randomLastName}`;
    attempts++;
    if (attempts > maxAttempts) {
      console.warn(`Could not generate a unique ${type} name after ${maxAttempts} attempts. Reusing names.`);
      break;
    }
  } while (usedNamesSet.has(newName));

  usedNamesSet.add(newName);
  return newName;
};

const getUniqueDoctorImageUrl = (gender: 'male' | 'female'): string => {
  let imageUrls: string[];
  let usedUrls: Set<string>;

  if (gender === 'male') {
    imageUrls = maleDoctorImages;
    usedUrls = usedMaleDoctorImageUrls;
  } else {
    imageUrls = femaleDoctorImages;
    usedUrls = usedFemaleDoctorImageUrls;
  }

  let imageUrl: string;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    imageUrl = imageUrls[Math.floor(Math.random() * imageUrls.length)];
    attempts++;
    if (attempts > maxAttempts) {
      console.warn(`Could not find a unique image for ${gender} doctor. Reusing images.`);
      break;
    }
  } while (usedUrls.has(imageUrl));

  usedUrls.add(imageUrl);
  return imageUrl;
};

const specializations = ['Cardiology', 'ENT', 'Pediatrics', 'General Practice', 'Dermatology', 'Orthopedics', 'Ophthalmology', 'Neurology', 'Oncology', 'Psychiatry', 'Gastroenterology', 'Endocrinology'];

// Function to determine price based on specialization complexity
const getSpecializationPrice = (specialization: string): number => {
  switch (specialization) {
    case 'General Practice':
      return 50; // Lower price for general consultation
    case 'Pediatrics':
    case 'ENT':
    case 'Dermatology':
    case 'Ophthalmology':
      return 80; // Medium price for common specialties
    case 'Cardiology':
    case 'Orthopedics':
    case 'Neurology':
    case 'Oncology':
    case 'Psychiatry':
    case 'Gastroenterology':
    case 'Endocrinology':
      return 120; // Higher price for complex/specialized fields
    default:
      return 70; // Default price
  }
};

const singaporeHospitals: Hospital[] = [
  // Central (at least 2 hospitals)
  { id: 'hosp-sgh', name: 'Singapore General Hospital', location: 'Outram Road', area: 'Central' },
  { id: 'hosp-kkh', name: 'KK Women\'s and Children\'s Hospital', location: 'Bukit Timah', area: 'Central' },
  { id: 'hosp-ttsh', name: 'Tan Tock Seng Hospital', location: 'Novena', area: 'Central' },
  { id: 'hosp-mtalv', name: 'Mount Alvernia Hospital', location: 'Thomson Road', area: 'Central' },
  { id: 'hosp-farrer', name: 'Farrer Park Hospital', location: 'Farrer Park', area: 'Central' },
  { id: 'hosp-gleneagles', name: 'Gleneagles Hospital', location: 'Napier Road', area: 'Central' },

  // West (at least 2 hospitals)
  { id: 'hosp-nu', name: 'National University Hospital', location: 'Kent Ridge', area: 'West' },
  { id: 'hosp-ngh', name: 'Ng Teng Fong General Hospital', location: 'Jurong East', area: 'West' },
  { id: 'hosp-jch', name: 'Jurong Community Hospital', location: 'Jurong East', area: 'West' },
  { id: 'hosp-westgate', name: 'Westgate Medical Centre', location: 'Jurong East', area: 'West' },

  // East (at least 2 hospitals)
  { id: 'hosp-cgh', name: 'Changi General Hospital', location: 'Simei', area: 'East' },
  { id: 'hosp-eh', name: 'Eastpoint Hospital', location: 'Simei', area: 'East' },
  { id: 'hosp-parkwayeast', name: 'Parkway East Hospital', location: 'Joo Chiat', area: 'East' },
  { id: 'hosp-sengkangch', name: 'Sengkang Community Hospital', location: 'Sengkang', area: 'East' },

  // South (at least 2 hospitals)
  { id: 'hosp-ah', name: 'Alexandra Hospital', location: 'Queenstown', area: 'South' },
  { id: 'hosp-sgh-outram', name: 'Outram Community Hospital', location: 'Outram', area: 'South' },
  { id: 'hosp-maple', name: 'Maple Medical Centre', location: 'HarbourFront', area: 'South' },
  { id: 'hosp-raffles', name: 'Raffles Hospital', location: 'Bugis', area: 'South' }, // Added for more South coverage

  // North (at least 2 hospitals)
  { id: 'hosp-skh', name: 'Sengkang General Hospital', location: 'Sengkang', area: 'North' },
  { id: 'hosp-khoo', name: 'Khoo Teck Puat Hospital', location: 'Yishun', area: 'North' },
  { id: 'hosp-yishun', name: 'Yishun Community Hospital', location: 'Yishun', area: 'North' },
  { id: 'hosp-woodlands', name: 'Woodlands Health Campus', location: 'Woodlands', area: 'North' },
];

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUserRole, setCurrentUserRole] = useState<'patient' | 'doctor' | null>(null);
  const [currentPatientProfile, setCurrentPatientProfile] = useState<PatientProfile | null>(null);
  const [registeredPatients, setRegisteredPatients] = useState<PatientProfile[]>([]);
  const [registeredDoctors, setRegisteredDoctors] = useState<DoctorProfile[]>([]);
  const [currentDoctorProfile, setCurrentDoctorProfile] = useState<DoctorProfile | null>(null);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [blockchainLogs, setBlockchainLogs] = useState<BlockchainEvent[]>([]);
  const [doctorSlots, setDoctorSlots] = useState<DoctorSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addBlockchainEvent = (event: Omit<BlockchainEvent, 'id' | 'timestamp'>) => {
    const newEvent = mockBlockchain.addEvent(event);
    setBlockchainLogs(mockBlockchain.getLogs());
  };

  const registerPatient = (name: string): PatientProfile | null => {
    // Check if a patient with this name already exists (case-insensitive)
    const nameExists = registeredPatients.some(
      (patient) => patient.name.toLowerCase() === name.toLowerCase()
    );

    if (nameExists) {
      toast.error(`A patient with the name "${name}" already exists. Please choose a different name.`);
      return null;
    }

    const newPatient: PatientProfile = {
      id: `patient-${Date.now()}`,
      name: name,
    };
    setRegisteredPatients((prev) => [...prev, newPatient]);
    setCurrentPatientProfile(newPatient);
    setCurrentUserRole('patient');
    toast.success(`Patient "${name}" registered and logged in!`);
    return newPatient;
  };

  const loginPatient = (patientId: string): boolean => {
    const patient = registeredPatients.find(p => p.id === patientId);
    if (patient) {
      setCurrentPatientProfile(patient);
      setCurrentUserRole('patient');
      toast.success(`Logged in as patient "${patient.name}"!`);
      return true;
    }
    toast.error('Patient not found.');
    return false;
  };

  const loginDoctor = (doctorId: string): boolean => {
    const doctor = registeredDoctors.find(d => d.id === doctorId);
    if (doctor) {
      setCurrentDoctorProfile(doctor);
      setCurrentUserRole('doctor');
      toast.success(`Logged in as "${doctor.name}"!`);
      return true;
    }
    toast.error('Doctor not found.');
    return false;
  };

  const bookSlot = (patientId: string, doctorId: string, slotId: string, hospitalId: string) => {
    setDoctorSlots(prev =>
      prev.map(slot =>
        slot.id === slotId
          ? { ...slot, status: 'booked', patientId: patientId, bookingId: `book-${Date.now()}` }
          : slot
      )
    );

    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      patientId,
      doctorId,
      slotId,
      hospitalId,
      bookingDate: new Date().toISOString(),
    };
    setBookings(prev => [...prev, newBooking]);

    const doctor = registeredDoctors.find(d => d.id === doctorId);
    const patient = registeredPatients.find(p => p.id === patientId);
    const slot = doctorSlots.find(s => s.id === slotId);

    if (doctor && patient && slot) {
      const newNotification: Notification = {
        id: `notif-${Date.now()}`,
        recipientId: doctorId,
        type: 'new_booking',
        message: `New appointment booked by ${patient.name} for ${format(new Date(`${slot.date}T${slot.time}`), 'PPPp')}.`,
        timestamp: new Date().toISOString(),
        read: false,
        details: { patientId, patientName: patient.name, slotId, bookingId: newBooking.id },
      };
      setNotifications(prev => [...prev, newNotification]);
    }

    addBlockchainEvent({
      type: 'slot_booked',
      details: { patientId, doctorId, slotId, bookingId: newBooking.id },
    });
  };

  const addDoctorSlot = (doctorId: string, date: string, time: string) => {
    const newSlot: DoctorSlot = {
      id: `slot-${Date.now()}`,
      doctorId,
      date,
      time,
      status: 'available',
      patientId: null,
      bookingId: null,
    };
    setDoctorSlots(prev => [...prev, newSlot]);
    addBlockchainEvent({
      type: 'slot_added',
      details: { doctorId, slotId: newSlot.id, date, time },
    });
  };

  const removeDoctorSlot = (slotId: string) => {
    const slotToRemove = doctorSlots.find(s => s.id === slotId);
    if (slotToRemove && slotToRemove.status === 'booked') {
      toast.error('Cannot remove a booked slot. Please cancel the booking first.');
      return;
    }
    setDoctorSlots(prev => prev.filter(slot => slot.id !== slotId));
    addBlockchainEvent({
      type: 'slot_removed',
      details: { slotId },
    });
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  // Initial mock data for demo
  React.useEffect(() => {
    // Generate 50 unique random patients
    const generatedPatients: PatientProfile[] = Array.from({ length: 50 }).map((_, i) => ({
      id: `patient-${1000 + i}`,
      name: generateUniqueName('patient'),
    }));
    setRegisteredPatients(generatedPatients);

    // Generate doctors based on the new requirements: 100 doctors per specialization per area
    const allGeneratedDoctors: DoctorProfile[] = [];
    let doctorIdCounter = 2000;

    const uniqueAreas = Array.from(new Set(singaporeHospitals.map(h => h.area)));

    specializations.forEach(specialization => {
      uniqueAreas.forEach(area => {
        const hospitalsInArea = singaporeHospitals.filter(h => h.area === area);
        if (hospitalsInArea.length === 0) {
          console.warn(`No hospitals found for area: ${area}`);
          return;
        }

        const numDoctorsForThisCombo = 100; // 100 doctors per specialization per area
        // Distribute these 100 doctors among the hospitals in this area
        for (let i = 0; i < numDoctorsForThisCombo; i++) {
          const hospital = hospitalsInArea[i % hospitalsInArea.length]; // Cycle through hospitals
          const gender: 'male' | 'female' = Math.random() < 0.5 ? 'male' : 'female';
          allGeneratedDoctors.push({
            id: `doctor-${doctorIdCounter++}`,
            name: generateUniqueName('doctor'),
            hospitalId: hospital.id,
            specialization: specialization,
            description: doctorDescriptions[Math.floor(Math.random() * doctorDescriptions.length)],
            price: getSpecializationPrice(specialization),
            gender: gender,
            imageUrl: getUniqueDoctorImageUrl(gender),
          });
        }
      });
    });
    setRegisteredDoctors(allGeneratedDoctors);

    // Simulate initial records for some generated patients
    const initialRecords: HealthRecord[] = [];
    const initialAccessRequests: AccessRequest[] = [];
    const initialDoctorSlots: DoctorSlot[] = [];
    const initialBookings: Booking[] = [];
    const initialNotifications: Notification[] = [];

    // Patient 1 (index 0) gets 2 records
    if (generatedPatients[0]) {
      const patient1 = generatedPatients[0];
      const rec1: HealthRecord = {
        id: `rec-${patient1.id}-001`,
        patientId: patient1.id,
        fileName: 'Annual_Checkup_2023.pdf',
        fileType: 'application/pdf',
        uploadDate: new Date('2023-01-15T10:00:00Z').toISOString(),
        content: 'This is a simulated content for Annual_Checkup_2023. It includes general health assessment, blood test results, and a summary of the visit. Patient is in good health. No major concerns. Recommended follow-up in 1 year.',
      };
      const rec2: HealthRecord = {
        id: `rec-${patient1.id}-002`,
        patientId: patient1.id,
        fileName: 'Dental_XRay_2024.jpg',
        fileType: 'image/jpeg',
        uploadDate: new Date('2024-03-20T11:30:00Z').toISOString(),
        content: 'Simulated content for Dental X-Ray. Shows no cavities. Healthy gums. Routine cleaning recommended.',
      };
      initialRecords.push(rec1, rec2);
      addBlockchainEvent({ type: 'upload', details: { patientId: patient1.id, patientName: patient1.name, recordId: rec1.id, fileName: rec1.fileName } });
      addBlockchainEvent({ type: 'upload', details: { patientId: patient1.id, patientName: patient1.name, recordId: rec2.id, fileName: rec2.fileName } });

      // Doctor 1 (index 0) requests access to patient 1's first record
      if (allGeneratedDoctors[0]) {
        const doctor1 = allGeneratedDoctors[0];
        const req1: AccessRequest = {
          id: `req-${patient1.id}-${doctor1.id}-001`,
          patientId: patient1.id,
          doctorId: doctor1.id,
          doctorName: doctor1.name,
          recordId: rec1.id,
          recordFileName: rec1.fileName,
          status: 'pending',
          requestDate: new Date('2024-07-20T14:30:00Z').toISOString(),
        };
        initialAccessRequests.push(req1);
        addBlockchainEvent({ type: 'request', details: { doctorId: doctor1.id, doctorName: doctor1.name, patientId: patient1.id, patientName: patient1.name, recordId: rec1.id } });
      }
    }

    // Patient 2 (index 1) gets 1 record
    if (generatedPatients[1]) {
      const patient2 = generatedPatients[1];
      const rec3: HealthRecord = {
        id: `rec-${patient2.id}-001`,
        patientId: patient2.id,
        fileName: 'Lab_Results_May_2024.pdf',
        fileType: 'application/pdf',
        uploadDate: new Date('2024-05-10T09:00:00Z').toISOString(),
        content: 'Simulated Lab Results. All values within normal range. No abnormalities detected.',
      };
      initialRecords.push(rec3);
      addBlockchainEvent({ type: 'upload', details: { patientId: patient2.id, patientName: patient2.name, recordId: rec3.id, fileName: rec3.fileName } });

      // Doctor 2 (index 1) requests and gets approved access to patient 2's record
      if (allGeneratedDoctors[1]) {
        const doctor2 = allGeneratedDoctors[1];
        const req2: AccessRequest = {
          id: `req-${patient2.id}-${doctor2.id}-001`,
          patientId: patient2.id,
          doctorId: doctor2.id,
          doctorName: doctor2.name,
          recordId: rec3.id,
          recordFileName: rec3.fileName,
          status: 'approved',
          requestDate: new Date('2024-06-01T10:00:00Z').toISOString(),
        };
        initialAccessRequests.push(req2);
        addBlockchainEvent({ type: 'request', details: { doctorId: doctor2.id, doctorName: doctor2.name, patientId: patient2.id, patientName: patient2.name, recordId: rec3.id } });
        addBlockchainEvent({ type: 'access_approved', details: { patientId: patient2.id, doctorId: doctor2.id, recordId: rec3.id, status: 'approved' } });
      }
    }

    // Generate initial slots for all doctors
    allGeneratedDoctors.forEach(doctor => {
      const today = new Date();
      for (let i = 0; i < 5; i++) { // 5 slots per doctor
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i + 1); // Start from tomorrow
        const dateString = format(futureDate, 'yyyy-MM-dd');
        const timeString = `${(9 + i) % 24 < 10 ? '0' : ''}${(9 + i) % 24}:00`; // 09:00, 10:00, etc.

        const slot: DoctorSlot = {
          id: `slot-${doctor.id}-${i}`,
          doctorId: doctor.id,
          date: dateString,
          time: timeString,
          status: 'available',
          patientId: null,
          bookingId: null,
        };
        initialDoctorSlots.push(slot);
        addBlockchainEvent({ type: 'slot_added', details: { doctorId: doctor.id, slotId: slot.id, date: slot.date, time: slot.time } });
      }
    });

    // Simulate one booked slot for a doctor
    if (allGeneratedDoctors[0] && generatedPatients[0] && initialDoctorSlots[0]) {
      const doctor1 = allGeneratedDoctors[0];
      const patient1 = generatedPatients[0];
      const slot1 = initialDoctorSlots.find(s => s.doctorId === doctor1.id); // Find one of doctor1's slots

      if (slot1) {
        slot1.status = 'booked';
        slot1.patientId = patient1.id;
        slot1.bookingId = `book-${Date.now()}-mock`;

        const mockBooking: Booking = {
          id: slot1.bookingId,
          patientId: patient1.id,
          doctorId: doctor1.id,
          slotId: slot1.id,
          hospitalId: doctor1.hospitalId,
          bookingDate: new Date().toISOString(),
        };
        initialBookings.push(mockBooking);

        const mockNotification: Notification = {
          id: `notif-${Date.now()}-mock`,
          recipientId: doctor1.id,
          type: 'new_booking',
          message: `New appointment booked by ${patient1.name} for ${format(new Date(`${slot1.date}T${slot1.time}`), 'PPPp')}.`,
          timestamp: new Date().toISOString(),
          read: false,
          details: { patientId: patient1.id, patientName: patient1.name, slotId: slot1.id, bookingId: mockBooking.id },
        };
        initialNotifications.push(mockNotification);
        addBlockchainEvent({ type: 'slot_booked', details: { patientId: patient1.id, doctorId: doctor1.id, slotId: slot1.id, bookingId: mockBooking.id } });
      }
    }


    setRecords(initialRecords);
    setAccessRequests(initialAccessRequests);
    setDoctorSlots(initialDoctorSlots);
    setBookings(initialBookings);
    setNotifications(initialNotifications);

  }, []); // Run once on mount

  return (
    <AppContext.Provider
      value={{
        currentUserRole,
        setCurrentUserRole,
        currentPatientProfile,
        setCurrentPatientProfile,
        registeredPatients,
        registerPatient,
        loginPatient,
        registeredDoctors,
        currentDoctorProfile,
        setCurrentDoctorProfile,
        loginDoctor,
        records,
        setRecords,
        accessRequests,
        setAccessRequests,
        blockchainLogs,
        addBlockchainEvent,
        hospitals: singaporeHospitals,
        doctorSlots,
        setDoctorSlots,
        bookings,
        setBookings,
        notifications,
        setNotifications,
        bookSlot,
        addDoctorSlot,
        removeDoctorSlot,
        markNotificationAsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

function App() {
  return (
    <AppProvider>
      <div className="relative min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 pt-20 pb-20">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/patient-auth" element={<PatientAuth />} />
            <Route path="/patient-login" element={<PatientLogin />} /> {/* New route */}
            <Route path="/patient-register" element={<PatientRegister />} /> {/* New route */}
            <Route path="/patient" element={<PatientDashboard />} />
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/blockchain" element={<BlockchainLogViewer />} />
          </Routes>
        </main>
        <Footer />
        <Toaster />
      </div>
    </AppProvider>
  );
}

export default App;
