import { createFileRoute } from "@tanstack/react-router";
import { EbyaheTapHub } from "../components/EbyaheTapHub";

function EbyaheTapRoutePage() {
  return (
    <main className="min-h-screen bg-[#0B132B] p-4 text-white">
      <div className="mx-auto max-w-7xl">
        <EbyaheTapHub />
      </div>
    </main>
  );
}

export const Route = createFileRoute("/ebyahetap")({
  component: EbyaheTapRoutePage,
});
