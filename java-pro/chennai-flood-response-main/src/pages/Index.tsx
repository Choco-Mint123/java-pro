import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useTranslation } from "react-i18next"; 
import Header from "../components/Header";
import AlertsBanner from "../components/AlertsBanner";
import HeroSection from "../components/HeroSection";
import VolunteerRegistration from "../components/VolunteerRegistration";
import DashboardPreview from "../components/DashboardPreview";
import CitizenReporting from "../components/CitizenReporting";
import AdminDashboard from "../components/AdminDashboard";
import EmergencyButton from "../components/EmergencyButton";

const PublicContent = () => (
  <>
    <HeroSection />
    <DashboardPreview />
    <CitizenReporting />
    <VolunteerRegistration />
  </>
);

const Index = () => {
  const { user, isLoading } = useAuth0(); 
  const { t } = useTranslation();
  const [view, setView] = useState<'public' | 'admin'>('public');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{t('loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header setView={setView} />
      <main className="pt-16">
        <AlertsBanner />
        {user && view === 'admin' ? <AdminDashboard /> : <PublicContent />}
      </main>
      
      <EmergencyButton />
    </div>
  );
};

export default Index;

