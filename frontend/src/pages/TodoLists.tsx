import React, { useState, useEffect } from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Icons } from "@/components/shared/Icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import api from "@/integrations/api/client";
interface Todo {
  id: string;
  content: string;
  completed: boolean;
  user_id: string;
  created_at: string;
  type: "personal" | "team";  // ← added
}
const TodoLists: React.FC = () => {
  const { toast } = useToast();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTodo, setNewTodo] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [activeTab, setActiveTab] = useState<"personal" | "team">("personal"); // ← added
  useEffect(() => { fetchTodos(); }, []);
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const data = await api.get<Todo[]>("/todos");
      setTodos(data);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load todos", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };
  // ── Filter by active tab ───────────────────────────────────────────────────
  const filteredTodos = todos.filter(t => t.type === activeTab);
  const completedCount = filteredTodos.filter(t => t.completed).length;
  const pendingCount   = filteredTodos.filter(t => !t.completed).length;
  const handleAdd = async () => {
    if (!newTodo.trim()) {
      toast({ title: "Error", description: "Please enter a todo item", variant: "destructive" });
      return;
    }
    try {
      setIsAdding(true);
      const todo = await api.post<Todo>("/todos", {
        content: newTodo.trim(),
        type: activeTab,          // ← send tab type to backend
      });
      setTodos([todo, ...todos]);
      setNewTodo("");
      toast({ title: "Success", description: "Todo added successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add todo", variant: "destructive" });
    } finally {
      setIsAdding(false);
    }
  };
  const handleToggle = async (todo: Todo) => {
    try {
      const updated = await api.put<Todo>(`/todos/${todo.id}`, {
        completed: !todo.completed,
        content: todo.content,
      });
      setTodos(todos.map(t => t.id === todo.id ? updated : t));
    } catch (error) {
      toast({ title: "Error", description: "Failed to update todo", variant: "destructive" });
    }
  };
  const handleEdit = async (todo: Todo, newContent: string) => {
    if (!newContent.trim()) return;
    try {
      const updated = await api.put<Todo>(`/todos/${todo.id}`, {
        completed: todo.completed,
        content: newContent.trim(),
      });
      setTodos(todos.map(t => t.id === todo.id ? updated : t));
      setEditingId(null);
      toast({ title: "Success", description: "Todo updated successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to update todo", variant: "destructive" });
    }
  };
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(todos.filter(t => t.id !== id));
      toast({ title: "Deleted", description: "Todo removed successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete todo", variant: "destructive" });
    }
  };
  return (
    <div className="container max-w-7xl mx-auto px-4">
      <PageHeader
        title="To-Do Lists"
        description={activeTab === "personal" ? "Manage your personal tasks" : "Manage your team tasks"}
        icon={<Icons.todos className="h-6 w-6" />}
      />
      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div className="flex gap-2 mt-6">
        {(["personal", "team"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-all ${
              activeTab === tab
                ? "bg-purple-600 text-white"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {tab === "personal" ? "👤 Personal" : "👥 Team"}
          </button>
        ))}
      </div>
      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-3xl font-bold">{filteredTodos.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-3xl font-bold text-orange-500">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-3xl font-bold text-green-500">{completedCount}</p>
          </CardContent>
        </Card>
      </div>
      {/* ── Add Todo ──────────────────────────────────────────────────────── */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>
            Add New {activeTab === "personal" ? "Personal" : "Team"} Todo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="What do you need to do?"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="flex-1"
            />
            <Button onClick={handleAdd} disabled={isAdding}>
              {isAdding ? (
                <Icons.spinner className="h-4 w-4 animate-spin" />
              ) : (
                <><Icons.add className="mr-2 h-4 w-4" />Add</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
      {/* ── Todo List ─────────────────────────────────────────────────────── */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>
            {activeTab === "personal" ? "My Tasks" : "Team Tasks"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Icons.spinner className="h-8 w-8 animate-spin" />
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <Icons.todos className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-1">
                No {activeTab} todos yet
              </h3>
              <p className="text-muted-foreground">
                Add your first {activeTab === "personal" ? "personal" : "team"} todo above!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Pending todos */}
              {filteredTodos.filter(t => !t.completed).map((todo) => (
                <div key={todo.id} className="flex items-center gap-3 p-3 rounded-md border hover:bg-muted/50 transition-colors">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => handleToggle(todo)}
                  />
                  {editingId === todo.id ? (
                    <Input
                      className="flex-1 h-7 text-sm"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleEdit(todo, editText);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                    />
                  ) : (
                    <span className="flex-1 text-sm">{todo.content}</span>
                  )}
                  {/* Team badge */}
                  {activeTab === "team" && (
                    <span className="text-xs bg-purple-900 text-purple-300 px-2 py-1 rounded-full">
                      👥 Team
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {new Date(todo.created_at).toLocaleDateString()}
                  </span>
                  <Button variant="ghost" size="sm"
                    onClick={() => { setEditingId(todo.id); setEditText(todo.content); }}>
                    <Icons.edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(todo.id)}>
                    <Icons.trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {/* Completed todos */}
              {filteredTodos.filter(t => t.completed).length > 0 && (
                <>
                  <div className="pt-4 pb-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      Completed ({completedCount})
                    </p>
                  </div>
                  {filteredTodos.filter(t => t.completed).map((todo) => (
                    <div key={todo.id} className="flex items-center gap-3 p-3 rounded-md border bg-muted/30 transition-colors">
                      <Checkbox
                        checked={todo.completed}
                        onCheckedChange={() => handleToggle(todo)}
                      />
                      <span className="flex-1 text-sm line-through text-muted-foreground">
                        {todo.content}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(todo.created_at).toLocaleDateString()}
                      </span>
                      <Button variant="ghost" size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(todo.id)}>
                        <Icons.trash className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
export default TodoLists;