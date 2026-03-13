import { inngest } from "@/inngest/client";
import { db } from "@/lib/prisma";
import { getUpcomingFixtures } from "@/lib/db/fixtures";
import { generateSignalsForFixture } from "@/lib/algorithm";

export const generateSignals = inngest.createFunction(
  {
    id: "generate-signals",
  },
  { event: "app/fixtures.upcoming" },
  async () => {
    const fixtures = await getUpcomingFixtures();
    for (const fixture of fixtures) {
      const signals = generateSignalsForFixture(fixture);
      // Process signals
    }
  }
);