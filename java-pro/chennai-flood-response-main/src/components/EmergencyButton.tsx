import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { AlertTriangle, Phone, MapPin, Clock } from "lucide-react";

const EmergencyButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  const emergencyContacts = [
    {
      service: "State Emergency Services",
      number: "108",
      description: "Medical, Fire, Police emergency",
      color: "bg-emergency"
    },
    {
      service: "Police",
      number: "100",
      description: "Law enforcement assistance",
      color: "bg-info"
    },
    {
      service: "Fire Department",
      number: "101",
      description: "Fire emergencies & rescue",
      color: "bg-warning"
    },
    {
      service: "Relief Coordination",
      number: "+91 44 1234 5678",
      description: "Disaster relief coordination",
      color: "bg-primary"
    }
  ];

  const handleCall = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            size="lg"
            className="fixed bottom-6 right-6 z-50 bg-emergency hover:bg-emergency/90 text-emergency-foreground shadow-lg rounded-full w-16 h-16 p-0 animate-pulse hover:animate-none transition-all duration-300"
          >
            <div className="flex flex-col items-center">
              <AlertTriangle className="w-6 h-6" />
              <span className="text-xs font-bold mt-1">SOS</span>
            </div>
          </Button>
        </DialogTrigger>
        
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-emergency">
              <AlertTriangle className="w-5 h-5" />
              <span>Emergency Contacts</span>
            </DialogTitle>
            <DialogDescription>
              Choose the appropriate emergency service for immediate assistance
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3">
            {emergencyContacts.map((contact, index) => (
              <div key={index} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{contact.service}</h4>
                    <p className="text-xs text-muted-foreground mt-1">  {contact.description}</p>
                  </div>
                  <Button
                    onClick={() => handleCall(contact.number)}
                    className={`${contact.color} hover:${contact.color}/90 text-white ml-4`}
                    size="sm"
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    {contact.number}
                  </Button>
                </div>
              </div>
            ))}
          </div>


          
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EmergencyButton;