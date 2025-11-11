import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Package, Home, Heart, Edit, X, Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ReliefOperation {
  id: string;
  name: string;
  location: string;
  description: string;
  status: string;
  createdAt: string;
  foodRequired: number;
  sheltersRequired: number;
  medicalRequired: number;
  foodAvailable: number;
  sheltersAvailable: number;
  medicalAvailable: number;
}

const initialFormData = {
    name: "", location: "", description: "",
    foodRequired: 0, sheltersRequired: 0, medicalRequired: 0,
};

const ManageOperations = () => {
  const [operations, setOperations] = useState<ReliefOperation[]>([]);
  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<ReliefOperation>>({});
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchOperations();
  }, []);

  const fetchOperations = async () => {
    try {
      const response = await fetch("http://localhost:8081/api/admin/operations");
      if (!response.ok) throw new Error("Failed to fetch projects.");
      const data = await response.json();
      setOperations(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "An unknown error occurred.");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // ... create logic remains the same
    try {
      const response = await fetch("http://localhost:8081/api/admin/operations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...formData, foodAvailable: 0, sheltersAvailable: 0, medicalAvailable: 0 }),
      });
      if (response.ok) {
        const newOp = await response.json();
        setOperations(prev => [newOp, ...prev]);
        toast({ title: "Success", description: "Relief project created." });
        setFormData(initialFormData);
      } else {
        throw new Error("Failed to create project");
      }
    } catch (error) {
        toast({ title: "Error", description: "Could not create project.", variant: "destructive" });
    }
  };
  
  const handleUpdate = async (id: string) => {
    try {
        const response = await fetch(`http://localhost:8081/api/admin/operations/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editData)
        });
        if (response.ok) {
            const updatedOp = await response.json();
            setOperations(ops => ops.map(op => op.id === id ? updatedOp : op));
            toast({ title: "Success", description: "Project resources updated." });
            setEditingId(null);
        } else {
            throw new Error("Failed to update project");
        }
    } catch (error) {
        toast({ title: "Error", description: "Could not update project.", variant: "destructive" });
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData({ ...formData, [name]: type === 'number' ? parseInt(value) || 0 : value });
  };
  
  const handleEditChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditData({ ...editData, [name]: parseInt(value) || 0 });
  };

  const startEditing = (operation: ReliefOperation) => {
    setEditingId(operation.id);
    setEditData(operation);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
            <CardTitle>Create New Relief Project</CardTitle>
        </CardHeader>
        <CardContent>
             <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input name="name" value={formData.name} onChange={handleInputChange} placeholder="Project Name" required/>
                    <Input name="location" value={formData.location} onChange={handleInputChange} placeholder="Location" required/>
                </div>
                <Textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="Description"/>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input name="foodRequired" type="number" value={formData.foodRequired} onChange={handleInputChange} placeholder="Food Required"/>
                    <Input name="sheltersRequired" type="number" value={formData.sheltersRequired} onChange={handleInputChange} placeholder="Shelters Required"/>
                    <Input name="medicalRequired" type="number" value={formData.medicalRequired} onChange={handleInputChange} placeholder="Medical Kits Required"/>
                </div>
                <Button type="submit">Create Project</Button>
            </form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Manage Existing Projects</CardTitle>
            <CardDescription>Update resource levels for ongoing operations.</CardDescription>
        </CardHeader>
        <CardContent>
            {error ? ( <Alert variant="destructive">{/* Error UI */}</Alert> ) : (
                <div className="space-y-4">
                    {operations.length > 0 ? operations.map(op => (
                        <div key={op.id} className="p-4 rounded-lg border">
                            {editingId === op.id ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-semibold">{op.name}</h4>
                                        <div>
                                            <Button variant="ghost" size="sm" onClick={() => handleUpdate(op.id)}><Check className="w-4 h-4 text-green-500"/></Button>
                                            <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}><X className="w-4 h-4 text-red-500"/></Button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <ResourceInput label="Food" name="foodAvailable" value={editData.foodAvailable ?? 0} onChange={handleEditChange} required={op.foodRequired}/>
                                        <ResourceInput label="Shelters" name="sheltersAvailable" value={editData.sheltersAvailable ?? 0} onChange={handleEditChange} required={op.sheltersRequired}/>
                                        <ResourceInput label="Medical" name="medicalAvailable" value={editData.medicalAvailable ?? 0} onChange={handleEditChange} required={op.medicalRequired}/>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-semibold">{op.name}</h4>
                                            <p className="text-sm text-muted-foreground">{op.location}</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => startEditing(op)}><Edit className="w-4 h-4 mr-2"/>Update</Button>
                                    </div>
                                    <div className="mt-4 space-y-3">
                                        <ResourceProgress name="Food" icon={Heart} available={op.foodAvailable} required={op.foodRequired} />
                                        <ResourceProgress name="Shelters" icon={Home} available={op.sheltersAvailable} required={op.sheltersRequired} />
                                        <ResourceProgress name="Medical" icon={Package} available={op.medicalAvailable} required={op.medicalRequired} />
                                    </div>
                                </div>
                            )}
                        </div>
                    )) : ( <p className="text-center py-4">No projects yet.</p> )}
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
};

const ResourceProgress = ({ name, icon: Icon, available, required }: any) => {
    const percentage = required > 0 ? (available / required) * 100 : 100;
    return (
        <div>
            <div className="flex justify-between items-center text-sm mb-1">
                <span className="flex items-center"><Icon className="w-4 h-4 mr-2"/>{name}</span>
                <span className="text-muted-foreground">{available} / {required}</span>
            </div>
            <Progress value={percentage} />
        </div>
    )
};

const ResourceInput = ({ label, name, value, onChange, required }: any) => (
    <div>
        <Label htmlFor={name} className="flex justify-between">
            <span>{label}</span>
            <span className="text-xs text-muted-foreground">Needed: {required}</span>
        </Label>
        <Input id={name} name={name} type="number" value={value} onChange={onChange} min="0"/>
    </div>
);

export default ManageOperations;

