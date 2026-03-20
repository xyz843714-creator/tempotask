import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { Icons } from "@/components/shared/Icons";
import api from "@/integrations/api/client";
const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [totalCompanies, setTotalCompanies] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const [tasksData, analyticsData] = await Promise.all([
        api.get<any[]>("/tasks"),
        api.get<any>("/analytics"),
      ]);
      setTasks(tasksData);
      setActivities(analyticsData.recentActivities || []);
      setTotalCompanies(analyticsData.totalCompanies || 0);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };
  const todoCount = tasks.filter(t => t.status === "todo").length;
  const inProgressCount = tasks.filter(t => t.status === "in progress").length;
  const completedCount = tasks.filter(t => t.status === "completed").length;
  const getRoleTitle = () => {
    switch (profile?.role) {
      case "superadmin": return { title: "SuperAdmin Dashboard", description: "Platform-wide overview and management" };
      case "admin": return { title: `${profile.companyName} Dashboard`, description: "Monitor your team's performance" };
      default: return { title: "My Dashboard", description: "Track your tasks and productivity" };
    }
  };
  const roleContent = getRoleTitle();
  return (
    <div className="container max-w-7xl mx-auto px-4">
      <PageHeader
        title={roleContent.title}
        description={roleContent.description}
        action={{ label: "Create Task", onClick: () => navigate("/tasks/new"), icon: <Icons.add className="mr-2 h-4 w-4" /> }}
      />
      {loading ? (
        <div className="flex justify-center py-12">
          <Icons.spinner className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <StatCard title="To Do" value={todoCount} icon={<Icons.tasks className="h-4 w-4" />} />
            <StatCard title="In Progress" value={inProgressCount} icon={<Icons.clock className="h-4 w-4" />} />
            <StatCard title="Completed" value={completedCount} icon={<Icons.completed className="h-4 w-4" />} trend={{ value: 12, isPositive: true }} />
            {profile?.role === "superadmin" && (
              <StatCard title="Total Companies" value={totalCompanies} icon={<Icons.building className="h-4 w-4" />} />
            )}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <Card className="lg:col-span-2">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Recent Tasks</h2>
                {tasks.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No tasks yet</p>
                ) : (
                  <div className="space-y-4">
                    {tasks.slice(0, 5).map((task) => (
                      <div key={task.id}
                        className="border rounded-md p-3 cursor-pointer hover:shadow-md transition-all"
                        onClick={() => navigate(`/tasks/${task.id}`)}>
                        <div className="flex justify-between">
                          <h3 className="font-medium">{task.title}</h3>
                          <div className={`px-2 py-1 text-xs rounded-full ${
                            task.status === "completed" ? "bg-green-100 text-green-800"
                            : task.status === "in progress" ? "bg-blue-100 text-blue-800"
                            : task.status === "blocked" ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"}`}>
                            {task.status}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{task.description}</p>
                        <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                          <div>Due: {task.due_date || "No date"}</div>
                          <div>Assignee: {task.assignee_name || "Unassigned"}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  <Button variant="outline" className="w-full" onClick={() => navigate("/tasks")}>
                    View All Tasks
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
                {activities.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No activity yet</p>
                ) : (
                  <div className="space-y-4">
                    {activities.slice(0, 6).map((activity: any) => (
                      <div key={activity.id} className="flex gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                          <Icons.activity className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm">
                            <span className="font-medium">{activity.user_name}</span>{" "}
                            {activity.action}{" "}
                            <span className="font-medium">{activity.target}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(activity.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
export default Dashboard;
