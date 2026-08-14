import Link from "next/link";
import { Suspense } from "react";
import { createTodo, toggleTodo } from "./actions";
import { AuthPanel } from "@/components/auth-panel";
import { SignOut } from "@/components/sign-out";
import { getCurrentUser } from "@/lib/auth";
import { listTodos } from "@/lib/db";

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div><p className="eyebrow">Next.js 16.3 · adapter-k8s</p><h1>Donezo.</h1></div>
      </header>
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="guest-grid">
        <div className="hero"><p className="lede">A deliberately small app with a very real deployment story.</p></div>
        <AuthPanel />
      </section>
    );
  }

  const todos = await listTodos(user.id);
  const complete = todos.filter((todo) => todo.completed).length;

  return (
    <>
      <header className="dashboard-heading">
        <div><p className="eyebrow">Workspace</p><h2>Today</h2></div>
        <div className="account"><span>{user.name ?? user.email ?? "Shoo user"}</span><SignOut /></div>
      </header>

      <section className="stats">
        <strong>{todos.length - complete}</strong> open <span>·</span> <strong>{complete}</strong> done
      </section>

      <form action={createTodo} className="new-todo">
        <input name="title" required maxLength={160} placeholder="What needs doing?" aria-label="Todo title" />
        <textarea name="notes" maxLength={2000} placeholder="Optional notes" aria-label="Todo notes" />
        <button className="button primary" type="submit">Add task</button>
      </form>

      <section className="todo-list" aria-label="Tasks">
        {todos.length === 0 ? <p className="empty">Nothing here yet. Add the first task above.</p> : null}
        {todos.map((todo) => (
          <article className={`todo ${todo.completed ? "done" : ""}`} key={todo.id}>
            <form action={toggleTodo.bind(null, todo.id, !todo.completed)}>
              <button className="check" aria-label={todo.completed ? "Mark open" : "Mark complete"}>
                {todo.completed ? "✓" : ""}
              </button>
            </form>
            <Link href={`/todos/${todo.id}`}>
              <strong>{todo.title}</strong>
              <span>{todo.notes || "No notes"}</span>
            </Link>
          </article>
        ))}
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return <section className="skeleton" aria-label="Loading tasks"><div /><div /><div /></section>;
}
