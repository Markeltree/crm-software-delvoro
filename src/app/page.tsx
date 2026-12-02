import { redirect } from "next/navigation";

// The CRM has no public landing page: signed-in advisors start on their dashboard.
export default function Home() {
  redirect("/dashboard");
}
