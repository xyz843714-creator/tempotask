import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Profile, UserRole } from "@/types/auth";
interface AuthContextType {
  user: Record<string, unknown> | null;
  profile: Partial<Profile> | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [profile, setProfile] = useState<Partial<Profile> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const s = session as any;
        if (s?.user) {
          setUser(s.user);
          const p: Partial<Profile> = {
            id: s.user.id,
            email: s.user.email,
            name: s.user.name,
            role: s.user.role || "user",
            companyId: s.user.company_id,
            companyName: s.user.company_name,
          };
          setProfile(p);
        } else {
          setUser(null);
          setProfile(null);
        }
        setIsLoading(false);
      }
    );
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = session.user as Record<string, unknown>;
        const p: Partial<Profile> = {
          id: u.id as string,
          email: u.email as string,
          name: u.name as string,
          role: (u.role as UserRole) || "user",
          companyId: u.company_id as string,
          companyName: u.company_name as string,
        };
        setUser(u);
        setProfile(p);
      }
      setIsLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.user) {
        const u = data.user as Record<string, unknown>;
        const p: Partial<Profile> = {
          id: u.id as string,
          email: u.email as string,
          name: u.name as string,
          role: (u.role as UserRole) || "user",
          companyId: u.company_id as string,
          companyName: u.company_name as string,
        };
        setUser(u);
        setProfile(p);
        toast.success("Login successful");
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || "Login failed");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    toast.success("Logged out successfully");
  };
  return (
    <AuthContext.Provider value={{ user, profile, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
