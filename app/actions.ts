"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  insertTodo,
  removeTodo,
  setTodoCompleted,
  todoCacheTag,
  todosCacheTag,
  updateTodo,
} from "@/lib/db";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  return user;
}

function requiredText(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  if (typeof value !== "string") throw new Error(`${key} is required`);
  const text = value.trim();
  if (!text || text.length > max) throw new Error(`${key} must be 1-${max} characters`);
  return text;
}

function optionalText(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length > max) throw new Error(`${key} must be at most ${max} characters`);
  return text;
}

export async function createTodo(formData: FormData) {
  const user = await requireUser();
  const id = await insertTodo(
    user.id,
    requiredText(formData, "title", 160),
    optionalText(formData, "notes", 2000),
  );
  updateTag(todosCacheTag(user.id));
  redirect(`/todos/${id}`);
}

export async function toggleTodo(id: string, completed: boolean) {
  const user = await requireUser();
  await setTodoCompleted(user.id, id, completed);
  updateTag(todosCacheTag(user.id));
  updateTag(todoCacheTag(user.id, id));
}

export async function saveTodo(id: string, formData: FormData) {
  const user = await requireUser();
  await updateTodo(
    user.id,
    id,
    requiredText(formData, "title", 160),
    optionalText(formData, "notes", 2000),
  );
  updateTag(todosCacheTag(user.id));
  updateTag(todoCacheTag(user.id, id));
}

export async function deleteTodo(id: string) {
  const user = await requireUser();
  await removeTodo(user.id, id);
  updateTag(todosCacheTag(user.id));
  updateTag(todoCacheTag(user.id, id));
  redirect("/");
}
