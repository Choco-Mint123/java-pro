import ManageVolunteers from "@/components/admin/ManageVolunteers";
import ManageOperations from "@/components/admin/ManageOperations";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Droplets } from "lucide-react";


export const AdminDashboard = () => {
  return (
    <section id="admin-dashboard" className="py-12 bg-muted/30 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold">Admin Dashboard</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-2">
            Manage volunteers and coordinate relief operations.
          </p>
        </div>

        <Tabs defaultValue="volunteers" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="volunteers">
              <Users className="w-4 h-4 mr-2" />
              Manage Volunteers
            </TabsTrigger>
            <TabsTrigger value="operations">
              <Droplets className="w-4 h-4 mr-2" />
              Manage Relief Projects
            </TabsTrigger>
          </TabsList>
          <TabsContent value="volunteers" className="mt-6">
            <ManageVolunteers />
          </TabsContent>
          <TabsContent value="operations" className="mt-6">
            <ManageOperations />
          </TabsContent>
        </Tabs>

      </div>
    </section>
  );
};


export default AdminDashboard;