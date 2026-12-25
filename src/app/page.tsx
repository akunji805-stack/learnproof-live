import { LearnProofApp } from "@/components/LearnProofApp";
import { listSessions } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialSessions = listSessions();
  return <LearnProofApp initialSessions={initialSessions} />;
}
