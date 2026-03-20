import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "@/components/shared/PageHeader";
import { Icons } from "@/components/shared/Icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Team } from "@/types/team";
import api from '@/integrations/api/client';

const Teams: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [teams, setTeams] = useState<Team[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [form, setForm] = useState({ name: "", description: "", companyId: "" });

  useEffect(() => {
    fetchTeams();
    fetchCompanies();
  }, []);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const data = await api.get<Team[]>("/teams");
      setTeams(data);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load teams", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const data = await api.get<any[]>("/companies");
      setCompanies(data);
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  const handleCreateTeam = async () => {
    if (!form.name) { toast({ title: "Error", description: "Team name is required", variant: "destructive" }); return; }
    if (!form.companyId) { toast({ title: "Error", description: "Company is required", variant: "destructive" }); return; }
    try {
      const newTeam = await api.post<Team>("/teams", {
        name: form.name,
        description: form.description,
        company_id: form.companyId,
      });
      const company = companies.find(c => c.id === form.companyId);
      setTeams([...teams, { ...newTeam, companyName: company?.name || "" }]);
      setForm({ name: "", description: "", companyId: "" });
      setIsCreateDialogOpen(false);
      toast({ title: "Success", description: "Team created successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to create team", variant: "destructive" });
    }
  };

  const handleEditTeam = async () => {
    if (!selectedTeam) return;
    if (!form.name) { toast({ title: "Error", description: "Team name is required", variant: "destructive" }); return; }
    try {
      await api.put(`/teams/${selectedTeam.id}`, {
        name: form.name,
        description: form.description,
        company_id: form.companyId,
      });
      const company = companies.find(c => c.id === form.companyId);
      setTeams(teams.map(t => t.id === selectedTeam.id
        ? { ...t, name: form.name, description: form.description, companyId: form.companyId, companyName: company?.name || t.companyName }
        : t
      ));
      setIsEditDialogOpen(false);
      toast({ title: "Success", description: "Team updated successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to update team", variant: "destructive" });
    }
  };

  const handleDeleteTeam = async () => {
    if (!selectedTeam) return;
    try {
      await api.delete(`/teams/${selectedTeam.id}`);
      setTeams(teams.filter(t => t.id !== selectedTeam.id));
      setIsDeleteDialogOpen(false);
      toast({ title: "Deleted", description: "Team deleted successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete team", variant: "destructive" });
    }
  };

  const openEditDialog = (team: Team) => {
    setSelectedTeam(team);
    setForm({ name: team.name, description: team.description, companyId: team.companyId });
    setIsEditDialogOpen(true);
  };

  const filteredTeams = teams.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.description || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="flex justify-center items-center py-12">
      <Icons.spinner className="h-8 w-8 animate-spin" />
    </div>
  );

  return (
    <div className="container max-w-7xl mx-auto px-4">
      <PageHeader
        title="Teams"
        description="Manage your organization teams"
        icon={<Icons.users className="h-6 w-6" />}
        action={{ label: "Create Team", onClick: () => setIsCreateDialogOpen(true), icon: <Icons.userPlus className="mr-2 h-4 w-4" /> }}
      />

      <div className="my-6">
        <Input placeholder="Search teams..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="max-w-md" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeams.map((team) => (
          <Card key={team.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{team.name}</CardTitle>
                <div className="flex">
                  <Button variant="ghost" size="sm" onClick={() => openEditDialog(team)}>
                    <Icons.edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedTeam(team); setIsDeleteDialogOpen(true); }}>
                    <Icons.trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <p className="text-sm font-medium">{team.companyName || "—"}</p>
              </div>
              {team.description && (
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm">{team.description}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Members ({team.members?.length || 0})</p>
                <div className="flex -space-x-2 mt-1">
                  {(team.members || []).slice(0, 3).map((member, i) => (
                    <Avatar key={i} className="border-2 border-background w-8 h-8">
                      <AvatarFallback className="text-xs">{member.name?.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback>
                    </Avatar>
                  ))}
                  {(team.members?.length || 0) === 0 && <p className="text-sm text-muted-foreground">No members yet</p>}
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => navigate(`/teams/${team.id}`)}>
                <Icons.view className="mr-2 h-4 w-4" />View Team
              </Button>
            </CardContent>
          </Card>
        ))}

        {filteredTeams.length === 0 && (
          <div className="col-span-full text-center py-12 bg-card rounded-md shadow-sm">
            <Icons.users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No teams found</h3>
            <p className="text-muted-foreground mb-4">{searchQuery ? "No teams match your search." : "You haven't created any teams yet."}</p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Icons.userPlus className="mr-2 h-4 w-4" />Create Team
            </Button>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Team</DialogTitle>
            <DialogDescription>Create a new team and assign it to a company</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Team Name</Label>
              <Input placeholder="Enter team name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Enter description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Company</Label>
              <Select value={form.companyId} onValueChange={(v) => setForm({ ...form, companyId: v })}>
                <SelectTrigger><SelectValue placeholder="Select a company" /></SelectTrigger>
                <SelectContent>
                  {companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateTeam}>Create Team</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>Update team information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Team Name</Label>
              <Input placeholder="Enter team name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Enter description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Company</Label>
              <Select value={form.companyId} onValueChange={(v) => setForm({ ...form, companyId: v })}>
                <SelectTrigger><SelectValue placeholder="Select a company" /></SelectTrigger>
                <SelectContent>
                  {companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleEditTeam}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Team</DialogTitle>
            <DialogDescription>Are you sure you want to delete "{selectedTeam?.name}"? This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteTeam}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Teams;
