import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, MapPin, Upload, Send, CheckCircle, Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CitizenReporting = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    issueType: "",
    description: "",
    location: "",
    urgency: "",
  });
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const { toast } = useToast();

  const issueTypes = [
    { value: "Flooding", labelKey: "issue_flooding" },
    { value: "Tree Fall", labelKey: "issue_tree_fall" },
    { value: "Power Outage", labelKey: "issue_power_outage" },
    { value: "Road Blockage", labelKey: "issue_road_blockage" },
    { value: "Building Damage", labelKey: "issue_building_damage" },
    { value: "Water Contamination", labelKey: "issue_water_contamination" },
    { value: "Medical Emergency", labelKey: "issue_medical_emergency" },
    { value: "Fire", labelKey: "issue_fire" },
    { value: "Other", labelKey: "issue_other" },
  ];

  const urgencyLevels = [
    { value: "low", labelKey: "urgency_low" },
    { value: "medium", labelKey: "urgency_medium" },
    { value: "high", labelKey: "urgency_high" },
    { value: "critical", labelKey: "urgency_critical" },
  ];

  const resetForm = () => {
    setFormData({ issueType: "", description: "", location: "", urgency: "" });
    setImages([]);
    setLocation(null);
    setIsSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.issueType || !formData.description) {
      toast({
        title: t('toast_missing_info_title'),
        description: t('toast_report_missing_info_desc'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    const submissionData = new FormData();
    submissionData.append("issueType", formData.issueType);
    submissionData.append("description", formData.description);
    submissionData.append("location", formData.location);
    submissionData.append("urgency", formData.urgency);
    images.forEach(image => {
      submissionData.append("images", image);
    });
    
    try {
      const response = await fetch("http://localhost:8081/api/reports", {
        method: "POST",
        body: submissionData,
      });

      if (response.ok) {
        setIsSubmitted(true);
        toast({
          title: t('toast_report_success_title'),
          description: t('toast_report_success_desc'),
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit report.");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      toast({
        title: t('toast_failure_title'),
        description: err instanceof Error ? err.message : t('toast_failure_desc'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(prev => [...prev, ...files].slice(0, 3)); 
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setLocation(coords);
          setFormData(prev => ({
            ...prev,
            location: `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`
          }));
          toast({
            title: t('toast_location_captured_title'),
            description: t('toast_location_captured_desc'),
          });
        },
        () => {
          toast({
            title: t('toast_location_error_title'),
            description: t('toast_location_error_desc'),
            variant: "destructive",
          });
        }
      );
    }
  };

  if (isSubmitted) {
    return (
      <section id="report" className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="max-w-2xl mx-auto text-center">
            <CardContent className="pt-16 pb-16">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{t('success_report_title')}</h3>
              <p className="text-muted-foreground mb-6">{t('success_report_message')}</p>
              <Button onClick={resetForm} variant="outline">{t('success_button_submit_another')}</Button>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section id="report" className="py-16 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('report_header')}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('report_subheader')}</p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Camera className="w-5 h-5" />
              <span>{t('report_form_title')}</span>
            </CardTitle>
            <CardDescription>{t('report_form_subtitle')}</CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="issue-type">{t('report_label_issue_type')}</Label>
                  <Select onValueChange={(value) => handleInputChange("issueType", value)} disabled={isSubmitting}>
                    <SelectTrigger><SelectValue placeholder={t('report_placeholder_issue_type')} /></SelectTrigger>
                    <SelectContent>
                      {issueTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>{t(type.labelKey)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="urgency">{t('report_label_urgency')}</Label>
                  <Select onValueChange={(value) => handleInputChange("urgency", value)} disabled={isSubmitting}>
                    <SelectTrigger><SelectValue placeholder={t('report_placeholder_urgency')} /></SelectTrigger>
                    <SelectContent>
                      {urgencyLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>{t(level.labelKey)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t('report_label_description')}</Label>
                <Textarea id="description" placeholder={t('report_placeholder_description')} className="min-h-24"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  required disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">{t('report_label_location')}</Label>
                <div className="flex space-x-2">
                  <Input id="location" placeholder={t('report_placeholder_location')}
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    className="flex-1" disabled={isSubmitting}
                  />
                  <Button type="button" variant="outline" onClick={getCurrentLocation}
                    className="flex items-center space-x-1" disabled={isSubmitting}>
                    <MapPin className="w-4 h-4" />
                    <span className="hidden sm:inline">{t('report_button_gps')}</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="images">{t('report_label_upload_images')}</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                  <input type="file" id="images" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={isSubmitting} />
                  <label htmlFor="images" className={isSubmitting ? "cursor-not-allowed" : "cursor-pointer"}>
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mb-1">{t('report_upload_instruction_1')}</p>
                    <p className="text-xs text-muted-foreground">{t('report_upload_instruction_2')}</p>
                  </label>
                </div>
                
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {images.map((image, index) => (
                      <div key={index} className="relative">
                        <img src={URL.createObjectURL(image)} alt={`Upload ${index + 1}`}
                          className="w-full h-20 object-cover rounded border" />
                        <button type="button" onClick={() => removeImage(index)} disabled={isSubmitting}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/90">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('button_submitting')}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {t('report_button_submit')}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default CitizenReporting;