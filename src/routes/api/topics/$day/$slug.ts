import { createFileRoute } from "@tanstack/react-router";
import { getTopicDay } from "@/lib/gpi/reports";

export const Route = createFileRoute("/api/topics/$day/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const topic = await getTopicDay({ data: params });
        if (!topic) return Response.json({ error: "not_found" }, { status: 404 });
        return Response.json(topic);
      },
    },
  },
});
