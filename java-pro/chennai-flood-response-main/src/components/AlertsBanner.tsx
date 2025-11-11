import { useState, useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

const AlertsBanner = () => {
  const [alerts, setAlerts] = useState<string[]>([]);
  const [currentAlert, setCurrentAlert] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

 
  const CORS_PROXY = "https://api.rss2json.com/v1/api.json?rss_url=";
  const RSS_URL = "https://sachet.ndma.gov.in/cap_public_website/rss/rss_tamil.xml";

  useEffect(() => {
    const fetchRSS = async () => {
      try {
        const res = await fetch(`${CORS_PROXY}${encodeURIComponent(RSS_URL)}`);
        if (!res.ok) throw new Error("Failed to fetch RSS feed");
        const data = await res.json();

        const floodAlerts = data.items
          .filter((item: any) =>
            item.title.toLowerCase().includes("flood") ||
            item.title.toLowerCase().includes("rain") ||
            item.title.toLowerCase().includes("storm")
          )
          .sort(
            (a: any, b: any) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
          )
          .map((item: any) => `${item.title} - ${new Date(item.pubDate).toLocaleString()}`);

        setAlerts(floodAlerts.length > 0 ? floodAlerts : ["No flood alerts currently."]);
      } catch (err) {
        console.error("Failed to fetch alerts:", err);
        setAlerts(["Failed to fetch alerts."]);
      }
    };

    fetchRSS();
  }, []);

  useEffect(() => {
    if (alerts.length === 0) return;
    const interval = setInterval(() => {
      setCurrentAlert(prev => (prev + 1) % alerts.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [alerts]);

  if (!isVisible || alerts.length === 0) return null;

  return (
    <div className="bg-red-600 text-white px-4 py-3 relative overflow-hidden">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 animate-pulse" />
          <div className="flex-1 min-w-0">
            <span className="font-medium text-sm sm:text-base">LIVE ALERT: </span>
            <span className="text-sm sm:text-base animate-fade-in">{alerts[currentAlert]}</span>
          </div>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="ml-4 p-1 hover:bg-white/20 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="absolute bottom-0 left-0 h-1 bg-white/30 w-full">
        <div
          className="h-full bg-white transition-all duration-5000 ease-linear"
          style={{ width: `${((currentAlert + 1) / alerts.length) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default AlertsBanner;
