import TasksManager from "@/components/TasksManager";
import { getVerifiedSessionUser } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tasks",
};

export default async function AdminTasksPage() {
  const verified = await getVerifiedSessionUser();
  const isAdmin = verified.user?.role === "admin";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
          TaskFlow Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Create, track, complete, and manage persistent tasks stored in
          MongoDB Atlas.
        </p>
      </div>
      <TasksManager scope={isAdmin ? "all" : "mine"} />
    </div>
  );
}
