# System Admin "Console Edition" Overhaul Report

This document summarizes the architectural and UI/UX transformations performed on the System Administration module of the Biashara One Platform. It serves as a guide for the frontend team to maintain consistency and expand functionality.

## 🚀 Key Transformations

### 1. Architecture Migration
- **Path Transformation**: Migrated the entire administration workspace from `/admin-dashboard` to `/system-admin`. 
- **Isolation**: Logic is now strictly grouped under `src/app/[locale]/system-admin/` and `src/components/features/system-admin/`.
- **Global Routing**: All internal navigation (Sidebar, Command Palette, Redirects) has been synchronized to the new `/system-admin` structure.

### 2. UI/UX Design Standards (Minimalist Enterprise)
We have moved away from the "neon console" aesthetic to a refined, **Minimalist Enterprise** style that matches the rest of the Biashara platform.
- **Containers**: Use `mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10` for page roots.
- **Cards**: Use `rounded-2xl` with `bg-card/50` and `backdrop-blur-sm`.
- **Icons**: Header icons should be `size-14` in a `rounded-2xl` container with `bg-primary/10 text-primary`.
- **Typography**: Clean, high-contrast text using standard `shadcn/ui` color tokens.

### 3. Navigation Upgrades
- **NavSearch (Command Palette)**: A high-performance orchestrator using `⌘K`. Categorized by **Operations**, **Financials**, and **Infrastructure**.
- **NavNotifications (Platform Pulse)**: A real-time telemetry feed integrated with the `usePlatformPulse` hook. Filters for P0 (Critical) and P1 (Warning) events.

---

## 🛠 Feature Guideline: "Add Staff Member"

To implement the "Add Staff Member" functionality, follow these senior-grade engineering steps:

### 1. Update the API/Hook
Extend `src/hooks/useUsers.ts` to include a `createStaff` mutation within `useUserActions`.

```typescript
// Add this to useUserActions in src/hooks/useUsers.ts
const createStaff = useMutation({
  mutationFn: async (data: { name: string; email: string; role: string }) => {
    const response = await api.post('platform-admin/users/staff/', data);
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
    toast.success('Staff member onboarded successfully');
  },
  onError: (error: any) => {
    toast.error(error.response?.data?.detail || 'Failed to onboard staff member');
  }
});
```

### 2. Component Implementation
Create a `AddStaffDialog` component in `src/components/features/system-admin/users/`.

- **Form**: Use `react-hook-form` with a `zod` schema.
- **Fields**:
  - `name`: String (Required)
  - `email`: Email (Required)
  - `role`: Select (`STAFF`, `ADMIN`)
- **UI**: Use the `Dialog` primitive from `shadcn/ui` with `rounded-2xl` styling.

### 3. Layout Integration
- Add the "Add Staff" button to the `UsersDashboard.tsx` header (similar to "New Organization" in `TenantsDashboard`).
- Ensure the button uses `rounded-full shadow-lg transition-all`.

---

## 📡 Backend Verification
The dashboard currently uses the following live endpoints:
- `GET /api/v1/platform-admin/subscriptions/stats/` (KPIs & Distribution)
- `GET /api/v1/platform-admin/dashboard/pulse/` (Real-time Events)
- `GET /api/v1/platform-admin/tenants/` (Ecosystem Nodes)

**Note**: All data fetching uses TanStack Query for optimal caching and state management. Ensure `refetchInterval` is maintained for the Pulse feed to keep the "live" feel.
