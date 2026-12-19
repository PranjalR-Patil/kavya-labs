"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  ListTodo,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
} from "lucide-react";

const PRIORITY_BADGES = {
  high: "bg-rose-50 text-rose-700 ring-rose-200",
  medium: "bg-amber-50 text-amber-800 ring-amber-200",
  low: "bg-slate-100 text-slate-700 ring-slate-200",
};

export default function TasksManager({ scope = "mine" }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all"); // all | pending | completed
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  // Per-task action loading
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    const url = scope === "all" ? "/api/tasks?scope=all" : "/api/tasks";

    fetch(url, { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.ok) {
          throw new Error(json.message || "Failed to load tasks.");
        }
        setTasks(json.tasks || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to fetch tasks.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [scope]);

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  const filteredTasks = tasks.filter((t) => {
    if (filter === "completed") return t.completed;
    if (filter === "pending") return !t.completed;
    return true;
  });

  async function handleCreateTask(e) {
    e.preventDefault();
    if (creating) return;

    if (!title.trim() || title.trim().length < 2) {
      setFormError("Please enter a task title (at least 2 characters).");
      return;
    }

    setCreating(true);
    setFormError("");
    setError("");

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to create task.");
      }

      setTasks((prev) => [json.task, ...prev]);
      setTitle("");
      setDescription("");
      setPriority("medium");
    } catch (err) {
      setFormError(err.message || "Could not create task.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleComplete(task) {
    if (busyId) return;
    setBusyId(task.id);
    setError("");

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to update task.");
      }

      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? json.task : item))
      );
    } catch (err) {
      setError(err.message || "Could not update task.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    if (busyId) return;
    setBusyId(taskId);
    setError("");

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to delete task.");
      }

      setTasks((prev) => prev.filter((item) => item.id !== taskId));
    } catch (err) {
      setError(err.message || "Could not delete task.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-label="TaskFlow Dashboard" className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Tasks
            </p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b1220] text-emerald-400">
              <ListTodo className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0b1220]">
            {loading ? "—" : totalCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Persisted in MongoDB</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Completed
            </p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-700">
            {loading ? "—" : completedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {totalCount > 0
              ? `${Math.round((completedCount / totalCount) * 100)}% completion rate`
              : "No tasks completed yet"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pending
            </p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-200">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0b1220]">
            {loading ? "—" : pendingCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Remaining in queue</p>
        </div>
      </div>

      {/* Create Task Form */}
      <form
        onSubmit={handleCreateTask}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-base font-bold text-[#0b1220]">
          Create Task
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Add a workflow task to your persistent TaskFlow queue.
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{formError}</span>
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="task-title" className="sr-only">
              Task title
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title (e.g., Review weekly AI metrics)"
              maxLength={140}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0b1220] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="task-description" className="sr-only">
              Task description
            </label>
            <input
              id="task-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes..."
              maxLength={500}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0b1220] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div className="sm:col-span-3 flex gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Task priority"
              className="w-28 rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-sm text-[#0b1220] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0b1220] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16233b] disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 text-emerald-400" />
              )}
              Add
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Task List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-sm font-bold text-[#0b1220]">
            Tasks ({filteredTasks.length})
          </h3>
          <div
            role="group"
            aria-label="Filter tasks"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            {[
              { id: "all", label: `All (${totalCount})` },
              { id: "pending", label: `Pending (${pendingCount})` },
              { id: "completed", label: `Completed (${completedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? "bg-[#0b1220] text-white"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            Loading tasks...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#0b1220]">
              {totalCount === 0
                ? "No tasks created yet"
                : "No tasks match this filter"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {totalCount === 0
                ? "Use the form above to add your first task."
                : "Switch tabs above to view other tasks."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredTasks.map((task) => {
              const isBusy = busyId === task.id;
              return (
                <li
                  key={task.id}
                  className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleComplete(task)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-emerald-600 disabled:opacity-50"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            task.completed
                              ? "text-slate-400 line-through"
                              : "text-[#0b1220]"
                          }`}
                        >
                          {task.title}
                        </p>
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                            PRIORITY_BADGES[task.priority] ||
                            PRIORITY_BADGES.medium
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      {task.description && (
                        <p className="mt-1 text-xs text-slate-600">
                          {task.description}
                        </p>
                      )}
                      {scope === "all" && task.userEmail && (
                        <p className="mt-1 text-[11px] text-slate-400">
                          Owner: {task.userEmail}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Delete task "${task.title}"`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
