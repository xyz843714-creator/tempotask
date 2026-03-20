import React, { useState, useEffect } from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Icons } from "@/components/shared/Icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, LineChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import api from "@/integrations/api/client";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444"];

const Analytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      const data = await api.get<any>("/analytics");
      setAnalytics(data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-12">
      <Icons.spinner className="h-8 w-8 animate-spin" />
    </div>
  );

  // Build chart data from real API data
  const statusData = analytics ? [
    { name: "To Do", count: analytics.byStatus["todo"] || 0 },
    { name: "In Progress", count: analytics.byStatus["in progress"] || 0 },
    { name: "Completed", count: analytics.byStatus["completed"] || 0 },
    { name: "Blocked", count: analytics.byStatus["blocked"] || 0 },
  ] : [];

  const priorityData = analytics ? [
    { name: "Low", count: analytics.byPriority["low"] || 0 },
    { name: "Medium", count: analytics.byPriority["medium"] || 0 },
    { name: "High", count: analytics.byPriority["high"] || 0 },
    { name: "Urgent", count: analytics.byPriority["urgent"] || 0 },
  ] : [];

  const pieData = statusData.filter(d => d.count > 0);

  return (
    <div className="container max-w-7xl mx-auto px-4">
      <PageHeader
        title="Analytics"
        description="Track your team's performance and productivity"
        icon={<Icons.chart className="h-6 w-6" />}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Tasks</p>
            <p className="text-4xl font-bold mt-1">{analytics?.totalTasks || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Companies</p>
            <p className="text-4xl font-bold mt-1">{analytics?.totalCompanies || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-4xl font-bold mt-1">{analytics?.totalUsers || 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Tasks by Status Bar Chart */}
        <Card>
          <CardHeader><CardTitle>Tasks by Status</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tasks by Priority Bar Chart */}
        <Card>
          <CardHeader><CardTitle>Tasks by Priority</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardHeader><CardTitle>Task Distribution</CardTitle></CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pieData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {pieData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
          <CardContent>
            {(analytics?.recentActivities || []).length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No activity yet</p>
            ) : (
              <div className="space-y-4">
                {(analytics?.recentActivities || []).map((a: any) => (
                  <div key={a.id} className="flex gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                      <Icons.activity className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">{a.user_name}</span>{" "}
                        {a.action}{" "}
                        <span className="font-medium">{a.target}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(a.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
