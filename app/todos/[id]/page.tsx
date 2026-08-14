import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { deleteTodo, saveTodo, toggleTodo } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";
import { findTodo } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) return { title: "Task" };
  const { id } = await params;
  const todo = await findTodo(user.id, id);
  return { title: todo?.title ?? "Task" };
}

export default async function TodoPage({ params }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const { id } = await params;
  const todo = await findTodo(user.id, id);
  if (!todo) notFound();

  return (
    <main className="shell narrow">
      <Link className="back" href="/">← All tasks</Link>
      <div className="detail-card">
        <div className="detail-heading">
          <div><p className="eyebrow">Task</p><h1>{todo.title}</h1></div>
          <form action={toggleTodo.bind(null, todo.id, !todo.completed)}>
            <button className="button">{todo.completed ? "Reopen" : "Complete"}</button>
          </form>
        </div>
        <form action={saveTodo.bind(null, todo.id)} className="edit-form">
          <label>Title<input name="title" defaultValue={todo.title} required maxLength={160} /></label>
          <label>Notes<textarea name="notes" defaultValue={todo.notes} maxLength={2000} rows={8} /></label>
          <button className="button primary" type="submit">Save changes</button>
        </form>
        <form action={deleteTodo.bind(null, todo.id)}>
          <button className="button danger" type="submit">Delete task</button>
        </form>
      </div>
    </main>
  );
}
