import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, UserPlus, Check, Loader2, MailCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import emailjs from "@emailjs/browser";

const VolunteerRegistration = () => {
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", skills: "", availability: "" });
  const [idFile, setIdFile] = useState<File | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Email verification states
  const [verificationCode, setVerificationCode] = useState("");
  const [enteredCode, setEnteredCode] = useState("");
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [sendingEmailCode, setSendingEmailCode] = useState(false);

  // Phone verification states
  const [enteredPhoneCode, setEnteredPhoneCode] = useState("");
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [sendingPhoneCode, setSendingPhoneCode] = useState(false);

  const { toast } = useToast();

  const resetForm = () => {
    setFormData({ name: "", phone: "", email: "", skills: "", availability: "" });
    setIdFile(null);
    setIsSubmitted(false);
    setVerificationCode("");
    setEnteredCode("");
    setIsEmailVerified(false);
    setEnteredPhoneCode("");
    setIsPhoneVerified(false);
  };

  const handleInputChange = (field: string, value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }));
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setIdFile(e.target.files?.[0] || null);

  const sendEmailCode = async () => {
    if (!formData.email) {
      toast({ title: "Missing Email", description: "Please enter your email.", variant: "destructive" });
      return;
    }
    setSendingEmailCode(true);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setVerificationCode(code);

    try {
      await emailjs.send(
        "service_y47xcdb",
        "template_rj4co9d", 
        { to_email: formData.email, from_name: formData.name || "Volunteer", verification_code: code },
        "M2TFK70ObyGKdcrM1"
      );
      toast({ title: "Email OTP Sent", description: "Check your inbox for the code." });
    } catch (error) {
      console.error(error);
      toast({ title: "Failed", description: "Could not send email OTP.", variant: "destructive" });
    } finally {
      setSendingEmailCode(false);
    }
  };

  const verifyEmailCode = () => {
    if (enteredCode === verificationCode) {
      setIsEmailVerified(true);
      toast({ title: "Verified", description: "Email verified successfully!" });
    } else {
      toast({ title: "Invalid Code", description: "Enter the correct code.", variant: "destructive" });
    }
  };

  const sendPhoneCode = async () => {
    if (!formData.phone) {
      toast({ title: "Missing Phone", description: "Please enter your phone number.", variant: "destructive" });
      return;
    }
    setSendingPhoneCode(true);
    try {
      const res = await fetch(`http://localhost:8081/api/phone/send?phone=${encodeURIComponent(formData.phone)}`, { method: "POST" });
      if (res.ok) {
        toast({ title: "Phone OTP Sent", description: "Check your phone for the code." });
      } else {
        toast({ title: "Failed", description: "Could not send phone OTP.", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Could not send OTP.", variant: "destructive" });
    } finally {
      setSendingPhoneCode(false);
    }
  };

 const verifyPhoneCode = async () => {
  try {
    const res = await fetch(
      `http://localhost:8081/api/phone/verify?phone=${encodeURIComponent(formData.phone)}&code=${enteredPhoneCode}`, // changed otp -> code
      { method: "POST" }
    );

    if (res.ok) {
      setIsPhoneVerified(true);
      toast({ title: "Verified", description: "Your phone has been verified!" });
    } else {
      toast({ title: "Invalid Code", description: "Please try again.", variant: "destructive" });
    }
  } catch {
    toast({ title: "Error", description: "Verification failed.", variant: "destructive" });
  }
};


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailVerified || !isPhoneVerified) {
      toast({ title: "Verification Required", description: "Verify email and phone before submitting.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    const submissionData = new FormData();
    submissionData.append("name", formData.name);
    submissionData.append("phone", formData.phone);
    submissionData.append("email", formData.email);
    submissionData.append("skills", formData.skills);
    submissionData.append("availability", formData.availability);
    if (idFile) submissionData.append("idFile", idFile);

    try {
      const res = await fetch("http://localhost:8081/api/register", { method: "POST", body: submissionData });
      if (!res.ok) throw new Error("Registration failed");
      setIsSubmitted(true);
      toast({ title: "Success", description: "Volunteer registered successfully!" });
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: error instanceof Error ? error.message : "Submission failed.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const availabilityOptions = [
    { value: "weekdays", label: "Weekdays" },
    { value: "weekends", label: "Weekends" },
    { value: "both", label: "Both" },
  ];

  if (isSubmitted) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="max-w-2xl mx-auto text-center">
            <CardContent className="pt-16 pb-16">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Registration Successful</h3>
              <p className="text-muted-foreground mb-6">Thank you for registering as a volunteer!</p>
              <Button onClick={resetForm} variant="outline">Register Another</Button>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2"><UserPlus className="w-5 h-5" /><span>Volunteer Registration</span></CardTitle>
            <CardDescription>Please complete the form and verify your email & phone.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">

              <div><Label htmlFor="name">Full Name</Label><Input id="name" value={formData.name} onChange={(e) => handleInputChange("name", e.target.value)} required /></div>

              <div>
                <Label>Email</Label>
                <div className="flex gap-2">
                  <Input type="email" value={formData.email} onChange={(e) => handleInputChange("email", e.target.value)} disabled={isEmailVerified} required />
                  <Button type="button" onClick={sendEmailCode} disabled={sendingEmailCode || isEmailVerified}>
                    {sendingEmailCode ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Code"}
                  </Button>
                </div>
                {!isEmailVerified && verificationCode && (
                  <div className="flex gap-2 mt-2">
                    <Input value={enteredCode} onChange={(e) => setEnteredCode(e.target.value)} placeholder="Enter email OTP" />
                    <Button type="button" onClick={verifyEmailCode}><MailCheck className="w-4 h-4 mr-1" />Verify</Button>
                  </div>
                )}
                {isEmailVerified && <p className="text-green-600 mt-2">✅ Email Verified</p>}
              </div>

              <div>
                <Label>Phone</Label>
                <div className="flex gap-2">
                  <Input value={formData.phone} onChange={(e) => handleInputChange("phone", e.target.value)} disabled={isPhoneVerified} required />
                  <Button type="button" onClick={sendPhoneCode} disabled={sendingPhoneCode || isPhoneVerified}>
                    {sendingPhoneCode ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send OTP"}
                  </Button>
                </div>
                {!isPhoneVerified && (
                  <div className="flex gap-2 mt-2">
                    <Input value={enteredPhoneCode} onChange={(e) => setEnteredPhoneCode(e.target.value)} placeholder="Enter phone OTP" />
                    <Button type="button" onClick={verifyPhoneCode}><MailCheck className="w-4 h-4 mr-1" />Verify</Button>
                  </div>
                )}
                {isPhoneVerified && <p className="text-green-600 mt-2">✅ Phone Verified</p>}
              </div>

              <div><Label htmlFor="skills">Skills</Label><Textarea id="skills" value={formData.skills} onChange={(e) => handleInputChange("skills", e.target.value)} required /></div>

              <div>
                <Label>Availability</Label>
                <Select onValueChange={(value) => handleInputChange("availability", value)}>
                  <SelectTrigger><SelectValue placeholder="Select Availability" /></SelectTrigger>
                  <SelectContent>{availabilityOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>

              <div>
                <Label>Upload ID</Label>
                <Input type="file" onChange={handleFileChange} />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || !isEmailVerified || !isPhoneVerified}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting...</> : "Register"}
              </Button>

            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default VolunteerRegistration;
