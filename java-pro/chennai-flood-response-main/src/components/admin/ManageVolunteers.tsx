import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Terminal, CheckCircle, ShieldAlert, ExternalLink } from "lucide-react";

interface Volunteer {
  id: string;
  name: string;
  phone: string;
  email: string;
  skills: string;
  availability: string;
  verified: boolean;
  idFileUrl: string | null;
}

const ManageVolunteers = () => {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const response = await fetch("http://localhost:8081/api/admin/volunteers");
        if (!response.ok) {
          throw new Error("Failed to fetch volunteers. Is the backend running?");
        }
        const data = await response.json();
        setVolunteers(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "An unknown error occurred.");
      } finally {
        setLoading(false);
      }
    };
    fetchVolunteers();
  }, []);

  const handleVerify = async (volunteerId: string) => {
    try {
        const response = await fetch(`http://localhost:8081/api/admin/volunteers/${volunteerId}/verify`, {
            method: 'PUT'
        });
        if (!response.ok) {
            throw new Error('Verification failed.');
        }
        setVolunteers(prev => 
            prev.map(v => v.id === volunteerId ? { ...v, verified: true } : v)
        );
        toast({
            title: "Success",
            description: "Volunteer has been verified.",
        });
    } catch (error) {
        toast({
            title: "Error",
            description: "Could not verify the volunteer.",
            variant: "destructive"
        });
    }
  };

  if (loading) {
    return <p className="text-center text-muted-foreground">Loading volunteers...</p>;
  }
  
  if (error) {
     return (
        <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Failed to Load Data</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
     )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registered Volunteers</CardTitle>
        <CardDescription>Review and verify new volunteer applications.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>ID Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {volunteers.length > 0 ? volunteers.map((v) => (
              <TableRow key={v.id}>
                <TableCell className="font-medium">{v.name}</TableCell>
                <TableCell>
                    <div>{v.phone}</div>
                    <div className="text-xs text-muted-foreground">{v.email}</div>
                </TableCell>
                <TableCell>
                  {v.idFileUrl ? (
                    <a href={`http://localhost:8081${v.idFileUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline flex items-center">
                      View ID <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground text-xs">Not provided</span>
                  )}
                </TableCell>
                <TableCell>
                    {v.verified ? (
                        <Badge variant="default" className="bg-green-500 text-white hover:bg-green-600">
                            <CheckCircle className="w-3 h-3 mr-1"/> Verified
                        </Badge>
                    ) : (
                        <Badge variant="secondary">
                            <ShieldAlert className="w-3 h-3 mr-1"/> Pending
                        </Badge>
                    )}
                </TableCell>
                <TableCell>
                  {!v.verified && v.idFileUrl && (
                    <Button size="sm" onClick={() => handleVerify(v.id)}>
                      Verify
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                  <TableCell colSpan={5} className="text-center">No volunteers have registered yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default ManageVolunteers;

