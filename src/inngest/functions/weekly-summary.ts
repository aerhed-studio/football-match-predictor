import { inngest } from '@/inngest/client'

export const weeklySummary = inngest.createFunction(
  { id: 'weekly-summary', name: 'Weekly Summary Email' },
  { cron: '0 9 * * 1' }, // Monday at 9am
  async () => {
    // For demo purposes, we'll mock this function
    return { message: 'Weekly summary email function triggered' }
  }
)