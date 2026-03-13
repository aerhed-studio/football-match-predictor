import { inngest } from "@/inngest/client";
import { db } from "@/lib/prisma";
import { upsertFixture } from "@/lib/db/fixtures";
import { upsertOdds } from "@/lib/db/odds";

export const refreshFixtures = inngest.createFunction(
  {
    id: "refresh-fixtures",
  },
  { event: "app/fixtures.refresh" },
  async () => {
    // Refresh logic
  }
);