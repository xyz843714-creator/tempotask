import { supabase } from "@/integrations/supabase/client";
import { Todo, Task, Comment, Attachment, TaskPriority, TaskStatus } from "@/types/task";
import { Company } from "@/types/company";
import { Team, TeamMember } from "@/types/team";

// Task adapters
export const mapDbTaskToTask = (dbTask: Record<string, any> | null, todos: Todo[] = [], comments: Comment[] = [], attachments: Attachment[] = []): Task => {
  if (!dbTask) {
    return {
      id: '',
      title: '',
      status: 'todo',
      priority: 'medium',
      createdAt: '',
      todos: [],
      comments: [],
      attachments: [],
      assignee: { id: '', name: 'Unassigned' },
      reporter: { id: '', name: 'System' }
    };
  }
  return {
    id: dbTask.id || '',
    title: dbTask.title || '',
    description: dbTask.description || '',
    status: (dbTask.status as TaskStatus) || 'todo',
    priority: (dbTask.priority as TaskPriority) || 'medium',
    createdAt: dbTask.created_at || '',
    dueDate: dbTask.due_date || '',
    companyId: dbTask.company_id || '',
    assignee: {
      id: dbTask.assignee_id || '',
      name: dbTask.assignee_name || 'Unassigned',
      avatar: dbTask.assignee_avatar || ''
    },
    reporter: {
      id: dbTask.reporter_id || '',
      name: dbTask.reporter_name || 'System',
      avatar: dbTask.reporter_avatar || ''
    },
    todos,
    comments,
    attachments
  };
};

export const mapTaskToDbTask = (task: Task) => {
  return {
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    due_date: task.dueDate,
    company_id: task.companyId || null,
    assignee_id: task.assignee.id || null,
    assignee_name: task.assignee.name,
    reporter_id: task.reporter.id || null,
    reporter_name: task.reporter.name
  };
};

// Todo adapters
export const mapDbTodoToTodo = (dbTodo: Record<string, any> | null): Todo => {
  if (!dbTodo) return { id: '', content: '', completed: false, createdAt: '' };
  return {
    id: dbTodo.id || '',
    content: dbTodo.content || '',
    completed: Boolean(dbTodo.completed),
    taskId: dbTodo.task_id || '',
    createdAt: dbTodo.created_at || ''
  };
};

export const mapTodoToDbTodo = (todo: Todo) => {
  return {
    content: todo.content,
    completed: todo.completed,
    task_id: todo.taskId || null
  };
};

// Company adapters
export const mapDbCompanyToCompany = (dbCompany: Record<string, any> | null): Company => {
  if (!dbCompany) {
    return {
      id: '',
      name: '',
      logo: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      createdAt: '',
      employeeCount: 0,
      status: 'active'
    };
  }
  return {
    id: dbCompany.id || '',
    name: dbCompany.name || '',
    logo: dbCompany.logo || '',
    address: dbCompany.address || '',
    phone: dbCompany.phone || '',
    email: dbCompany.email || '',
    website: dbCompany.website || '',
    createdAt: dbCompany.created_at || '',
    employeeCount: Number(dbCompany.employee_count) || 0,
    status: (dbCompany.status as "active" | "inactive" | "suspended") || "active"
  };
};

export const mapCompanyToDbCompany = (company: Company) => {
  return {
    name: company.name,
    logo: company.logo || '',
    address: company.address || '',
    phone: company.phone || '',
    email: company.email || '',
    website: company.website || '',
    employee_count: company.employeeCount,
    status: company.status
  };
};

// Team adapters
export const mapDbTeamToTeam = (dbTeam: Record<string, any> | null, members: Record<string, any>[] = []): Team => {
  if (!dbTeam) {
    return {
      id: '',
      name: '',
      description: '',
      companyId: '',
      companyName: '',
      createdAt: '',
      members: []
    };
  }
  return {
    id: dbTeam.id || '',
    name: dbTeam.name || '',
    description: dbTeam.description || '',
    companyId: dbTeam.company_id || '',
    companyName: dbTeam.company_name || '',
    members: members.map((m): TeamMember => mapDbTeamMemberToTeamMember(m)),
    createdAt: dbTeam.created_at || ''
  };
};

export const mapTeamToDbTeam = (team: Team) => {
  return {
    name: team.name,
    description: team.description,
    company_id: team.companyId,
  };
};

export const mapDbTeamMemberToTeamMember = (dbMember: Record<string, any> | null): TeamMember => {
  if (!dbMember) return { id: '', name: '', role: '', email: '', avatar: '' };
  return {
    id: dbMember.id || '',
    name: dbMember.name || '',
    email: dbMember.email || '',
    role: dbMember.role || '',
    avatar: dbMember.avatar || '',
  };
};

export const mapTeamMemberToDbTeamMember = (member: TeamMember, teamId: string) => {
  return {
    name: member.name,
    email: member.email,
    role: member.role,
    avatar: member.avatar || '',
    team_id: teamId,
  };
};
