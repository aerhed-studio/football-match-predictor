import { inngest } from "@/inngest/client";
import { db } from "@/lib/prisma";
import { getFinishedFixturesWithOpenSignals } from "@/lib/db/fixtures";

export const recordOutcomes = inngest.createFunction(
  {
    id: "record-outcomes",
  },
  { event: "app/fixtures.finished" },
  async () => {
    const fixtures = await getFinishedFixturesWithOpenSignals();
    // Process outcomes
  }
);