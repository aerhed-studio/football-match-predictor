import { serve } from 'inngest/next'
import { inngest } from '@/inngest/client'
import { refreshFixtures } from '@/inngest/functions/refresh-fixtures'
import { generateSignals } from '@/inngest/functions/generate-signals'
import { recordOutcomes } from '@/inngest/functions/record-outcomes'
import { dailyDigest } from '@/inngest/functions/daily-digest'
import { weeklySummary } from '@/inngest/functions/weekly-summary'

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    refreshFixtures,
    generateSignals,
    recordOutcomes,
    dailyDigest,
    weeklySummary,
  ],
})
