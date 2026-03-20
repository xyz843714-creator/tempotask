import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import TaskCard from "@/components/tasks/TaskCard";
import TaskFilters from "@/components/tasks/TaskFilters";
import { Icons } from "@/components/shared/Icons";
import { Task } from "@/types/task";
import { supabase } from "@/integrations/supabase/client";
import { mapDbTaskToTask } from "@/utils/supabaseAdapters";
import { useToast } from "@/hooks/use-toast";

const Tasks: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "all", priority: "all", assignee: "all" });

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("tasks").select("*");
      if (error) throw error;
      if (data && Array.isArray(data)) {
        const formatted = data.map((t: Record<string, any>) => mapDbTaskToTask(t));
        setAllTasks(formatted);
        setTasks(formatted);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast({ title: "Error", description: "Failed to load tasks", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term: string) => {
    const newFilters = { ...filters, search: term };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const handleFilterChange = (filter: string, value: string) => {
    const newFilters = { ...filters, [filter]: value };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  const applyFilters = (currentFilters: typeof filters) => {
    let filtered = [...allTasks];
    if (currentFilters.search) {
      const s = currentFilters.search.toLowerCase();
      filtered = filtered.filter(t => t.title.toLowerCase().includes(s) || (t.description || "").toLowerCase().includes(s));
    }
    if (currentFilters.status !== "all") filtered = filtered.filter(t => t.status === currentFilters.status);
    if (currentFilters.priority !== "all") filtered = filtered.filter(t => t.priority === currentFilters.priority);
    setTasks(filtered);
  };

  const handleClearFilters = () => {
    setFilters({ search: "", status: "all", priority: "all", assignee: "all" });
    setTasks(allTasks);
  };

  return (
    <div className="container max-w-7xl mx-auto px-4">
      <PageHeader
        title="Tasks"
        description="Manage and track all tasks"
        action={{ label: "Create Task", onClick: () => navigate("/tasks/new"), icon: <Icons.add className="mr-2 h-4 w-4" /> }}
      />
      <TaskFilters onSearch={handleSearch} onFilterChange={handleFilterChange} onClearFilters={handleClearFilters} filters={filters} />
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Icons.spinner className="h-8 w-8 animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <Icons.tasks className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-1">No tasks found</h3>
          <p className="text-muted-foreground mb-4">Get started by creating your first task.</p>
          <Button onClick={() => navigate("/tasks/new")}><Icons.add className="mr-2 h-4 w-4" />Create Task</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard key={task.id} id={task.id} title={task.title} description={task.description}
              status={task.status} priority={task.priority} dueDate={task.dueDate} assignee={task.assignee} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;
