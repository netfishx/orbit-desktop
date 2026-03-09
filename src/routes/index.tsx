import { createFileRoute } from "@tanstack/react-router";

function IndexPage() {
  return (
    <div className="flex h-screen items-center justify-center">
      <h1 className="text-4xl font-bold">Orbit Desktop</h1>
    </div>
  );
}

export const Route = createFileRoute("/")({
  component: IndexPage,
});
