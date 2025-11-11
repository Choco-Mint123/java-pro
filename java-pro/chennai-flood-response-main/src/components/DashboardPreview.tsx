
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next"; 
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Home,
  Pill,
  MapPin,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const customMarkerIcon = new L.Icon({
  iconUrl: "https://developers.google.com/maps/documentation/javascript/examples/full/images/beachflag.png",
  iconSize: [20, 32], iconAnchor: [10, 32], popupAnchor: [0, -32],
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  shadowSize: [41, 41], shadowAnchor: [12, 41],
});

const DashboardPreview = () => {
  const { t } = useTranslation(); 
  const [incidentReports, setIncidentReports] = useState<any[]>([]);
  const [resourceSummary, setResourceSummary] = useState({
      food: { needed: 0, available: 0 },
      shelters: { needed: 0, available: 0 },
      medical: { needed: 0, available: 0 },
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const reportsRes = await fetch("http://localhost:8081/api/reports");
        if (!reportsRes.ok) throw new Error("Failed to fetch incident reports");
        const reportsData = await reportsRes.json();
        const mappedReports = reportsData.map((report: any, index: number) => ({
            id: report.id ?? index, location: report.location || "Unknown",
            type: report.issueType || "General", severity: report.urgency || "Low",
            status: report.status || "active", time: new Date(report.reportedAt || Date.now()).toLocaleString(),
            description: report.description || "", 
            lat: parseFloat(report.location?.split(',')[0]) || 13.0827, 
            lng: parseFloat(report.location?.split(',')[1]) || 80.2707,
        }));
        setIncidentReports(mappedReports);
        
        const summaryRes = await fetch("http://localhost:8081/api/operations/summary");
        if (!summaryRes.ok) throw new Error("Failed to fetch resource summary");
        const summaryData = await summaryRes.json();
        setResourceSummary(summaryData);
      } catch (error) {
        console.error("Dashboard data fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const resourceData = [
    { type: t('resourceFood'), ...resourceSummary.food },
    { type: t('resourceShelters'),  ...resourceSummary.shelters },
    { type: t('resourceMedical'), ...resourceSummary.medical }
  ];

  const getStatusIcon = (status: string) => { 
    switch (status.toLowerCase()) {
      case "active":
      case "reported":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "resolved":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };
  const getSeverityColor = (severity: string) => { 
    switch (severity.toLowerCase()) {
      case "high": case "critical": return "bg-red-500 text-white";
      case "medium": return "bg-yellow-500 text-white";
      case "low": return "bg-blue-500 text-white";
      default: return "bg-gray-300 text-black";
    }
  };
  const FitBounds = ({ reports }: { reports: any[] }) => {
    const map = useMap();
    useEffect(() => {
      if (reports.length > 0) {
        const bounds = L.latLngBounds(reports.map((r) => [r.lat, r.lng]));
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      }
    }, [reports, map]);
    return null;
  };

  return (
    <section id="dashboard" className="py-16 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
         
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('dashboardTitle')}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('dashboardSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {isLoading ? (
            <p className="text-center md:col-span-3">{t('loadingResources')}</p>
          ) : (
            resourceData.map((resource) => {
              const percentage = resource.needed > 0 ? (resource.available / resource.needed) * 100 : 100;
              let statusKey = "good";
              if (percentage < 50) statusKey = "urgent";
              else if (percentage < 75) statusKey = "moderate";

              return (
                <Card key={resource.type} className="relative overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg bg-opacity-10 ${resource}`}>
                      </div>
                      <Badge variant={statusKey === "urgent" ? "destructive" : statusKey === "moderate" ? "secondary" : "default"}>
                        {statusKey}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{resource.type}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>{t('available')}: {resource.available}</span>
                        <span>{t('needed')}: {resource.needed}</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {percentage >= 100 ? t('supplySufficient') :
                         percentage >= 75 ? t('supplyAdequate') :
                         percentage >= 50 ? t('supplyLow') : t('supplyCritical')}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2"><MapPin/><span>{t('incidentMapTitle')}</span></CardTitle>
              <CardDescription>{t('incidentMapSubtitle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96 rounded-lg overflow-hidden">
                <MapContainer center={[13.0827, 80.2707]} zoom={12} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {incidentReports.map((incident) => (
                    <Marker key={incident.id} position={[incident.lat, incident.lng]} icon={customMarkerIcon}>
                      <Popup>
                        <b>{incident.type}</b><br/>{incident.description}
                      </Popup>
                    </Marker>
                  ))}
                   <FitBounds reports={incidentReports} />
                </MapContainer>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2"><AlertCircle /><span>{t('recentIncidentsTitle')}</span></div>
                <Badge variant="outline" className="text-xs">{t('liveUpdates')}</Badge>
              </CardTitle>
              <CardDescription>{t('recentIncidentsSubtitle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {incidentReports.length > 0 ? (
                  incidentReports.map((incident) => (
                    <div key={incident.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                       <div className="flex-shrink-0 mt-1">{getStatusIcon(incident.status)}</div>
                       <div className="flex-1 min-w-0">
                         <div className="flex items-center justify-between mb-1">
                           <p className="font-medium text-sm truncate pr-2">{incident.location}</p>
                           <Badge className={`text-xs ${getSeverityColor(incident.severity)}`}>{incident.severity}</Badge>
                         </div>
                         <p className="text-sm text-muted-foreground">{incident.type}</p>
                         <p className="text-xs text-muted-foreground mt-1">{incident.time}</p>
                       </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">{t('noIncidents')}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DashboardPreview;

