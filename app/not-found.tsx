import Link from "next/link";

export default function NotFound() {
  return <main className="centered"><div className="auth-card"><h1>Task not found</h1><Link className="button primary" href="/">Back to the list</Link></div></main>;
}
