import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import PageHeader from "@/components/shared/PageHeader";
import { Icons } from "@/components/shared/Icons";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import api from "@/integrations/api/client";

const CompanyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [company, setCompany] = useState<any>(null);
  const [teams, setTeams] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchCompany(id);
  }, [id]);

  const fetchCompany = async (companyId: string) => {
    try {
      const data = await api.get<any>(`/companies/${companyId}`);
      setCompany(data);
      setTasks(data.tasks || []);

      const allTeams = await api.get<any[]>("/teams");
      setTeams(allTeams.filter((t: any) => t.company_id === companyId));
    } catch (error) {
      console.error("Error fetching company:", error);
      toast.error("Failed to load company details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <Icons.spinner className="h-8 w-8 animate-spin" />
    </div>
  );

  if (!company) return (
    <div className="container mx-auto px-4 py-12 text-center">
      <h2 className="text-2xl font-bold">Company not found</h2>
      <Button className="mt-4" onClick={() => navigate('/companies')}>Back to Companies</Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4">
      <PageHeader
        title={company.name}
        description="Company details and information"
        icon={<Icons.building2 className="h-6 w-6" />}
        breadcrumbs={[
          { label: "Companies", href: "/companies" },
          { label: company.name, href: `/companies/${company.id}` },
        ]}
        action={{
          label: "Edit Company",
          onClick: () => navigate(`/companies/${company.id}/edit`),
          icon: <Icons.edit className="mr-2 h-4 w-4" />,
        }}
      />

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="teams">Teams ({teams.length})</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader><CardTitle>Company Information</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-6">
                  <Avatar className="h-28 w-28">
                    <AvatarFallback className="text-2xl">{company.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-grow space-y-4">
                    <div>
                      <h3 className="text-lg font-medium flex items-center gap-2">
                        {company.name}
                        <Badge variant={company.status === "active" ? "default" : "destructive"}>{company.status}</Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">{company.employee_count} employees</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {company.website && <div><p className="text-sm font-medium">Website</p><a href={company.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">{company.website}</a></div>}
                      {company.email && <div><p className="text-sm font-medium">Email</p><a href={`mailto:${company.email}`} className="text-sm text-primary hover:underline">{company.email}</a></div>}
                      {company.phone && <div><p className="text-sm font-medium">Phone</p><p className="text-sm">{company.phone}</p></div>}
                      {company.address && <div><p className="text-sm font-medium">Address</p><p className="text-sm">{company.address}</p></div>}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Company Stats</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div><p className="text-sm text-muted-foreground">Status</p><p className="text-2xl font-bold capitalize">{company.status}</p></div>
                  <Separator />
                  <div><p className="text-sm text-muted-foreground">Employees</p><p className="text-2xl font-bold">{company.employee_count}</p></div>
                  <Separator />
                  <div><p className="text-sm text-muted-foreground">Created</p><p className="text-sm">{new Date(company.created_at).toLocaleDateString()}</p></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TEAMS */}
        <TabsContent value="teams" className="mt-6">
          {teams.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Icons.users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No teams yet</h3>
                <Button onClick={() => navigate("/teams")}>
                  <Icons.add className="mr-2 h-4 w-4" />Create Team
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teams.map((team: any) => (
                <Card key={team.id} className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/teams/${team.id}`)}>
                  <CardHeader><CardTitle className="text-lg">{team.name}</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{team.description}</p>
                    <p className="text-sm mt-2">Members: {team.members?.length || 0}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TASKS */}
        <TabsContent value="tasks" className="mt-6">
          {tasks.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Icons.tasks className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No tasks yet</h3>
                <Button onClick={() => navigate("/tasks/new")}>
                  <Icons.add className="mr-2 h-4 w-4" />Create Task
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tasks.map((task: any) => (
                <Card key={task.id} className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/tasks/${task.id}`)}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <h3 className="font-medium">{task.title}</h3>
                      <Badge variant={task.status === "completed" ? "default" : "secondary"}>{task.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                    <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                      <span>Due: {task.due_date || "No date"}</span>
                      <span>{task.priority}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CompanyDetails;

