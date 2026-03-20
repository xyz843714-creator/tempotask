import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "@/components/shared/PageHeader";
import { Icons } from "@/components/shared/Icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import api from "@/integrations/api/client";
import { mapDbCompanyToCompany } from "@/utils/supabaseAdapters";
import { Company } from "@/types/company";
import { useToast } from "@/hooks/use-toast";

const Companies: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCompanies(); }, []);

  const fetchCompanies = async () => {
  try {
    setLoading(true);
    const data = await api.get<any[]>("/companies");
    setCompanies(data);
  } catch (error) {
    toast({ title: "Error", description: "Failed to load companies", variant: "destructive" });
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="container max-w-7xl mx-auto px-4">
      <PageHeader
        title="Companies"
        description="Manage companies on the platform"
        icon={<Icons.building className="h-6 w-6" />}
        action={{ label: "Add Company", onClick: () => navigate("/companies/new"), icon: <Icons.add className="mr-2 h-4 w-4" /> }}
      />
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Icons.spinner className="h-8 w-8 animate-spin" />
        </div>
      ) : companies.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <Icons.building className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-1">No companies found</h3>
          <p className="text-muted-foreground mb-4">Get started by creating your first company.</p>
          <Button onClick={() => navigate("/companies/new")}><Icons.add className="mr-2 h-4 w-4" />Add Company</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {companies.map((company) => (
            <Card key={company.id} className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => navigate(`/companies/${company.id}`)}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle>{company.name}</CardTitle>
                  <Badge variant={company.status === "active" ? "default" : "secondary"}>{company.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {company.email && <p>📧 {company.email}</p>}
                  {company.phone && <p>📞 {company.phone}</p>}
                  {company.address && <p>📍 {company.address}</p>}
                  <p>👥 {company.employeeCount} employees</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Companies;
