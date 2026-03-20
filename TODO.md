# TempoTask Complete Fix Plan

## Status: Plan Approved & Updated ✅

## Steps:

### 1. Install Dependencies [DONE - Frontend ok, Backend needs VS C++ for better-sqlite3]
- Backend: npm --prefix tempotask/backend install (failed - manual VS Build Tools needed)
- Frontend: npm --prefix tempotask/frontend install [DONE]

### 2. Start Backend [PENDING]
- npm --prefix tempotask/backend start (fails until deps)
- Manual: Install Visual Studio Build Tools with C++, retry npm install better-sqlite3 --build-from-source

### 3. Fix TS Issues [MOST DONE]
- [x] types/task.ts: Optional fields
- [x] utils/supabaseAdapters.ts: Record<any>, null handling
- [x] pages/Companies.tsx: Type guards
- [x] pages/Tasks.tsx: Type guards
- [x] context/AuthContext.tsx: Partial<Profile>, safe mapping
- [ ] pages/TodoLists.tsx, Teams.tsx, TeamDetails.tsx, Team.tsx: Unsafe data casts
- [ ] Lint: npm --prefix tempotask/frontend run lint -- --fix

### 4. Fix API Mismatch [PENDING]
- Create api/client.ts proxy to localhost:3001

### 5. Test [PENDING]
- Frontend dev, login, check console

**Current Progress: Core TS fixes complete, remaining page errors, deps/backend pending**

