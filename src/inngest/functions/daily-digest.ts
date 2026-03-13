import { inngest } from '@/inngest/client'

export const dailyDigest = inngest.createFunction(
  { id: 'daily-digest', name: 'Daily Digest Email' },
  { cron: '0 9 * * *' }, // 9am daily
  async () => {
    // For demo purposes, we'll mock this function
    return { message: 'Daily digest email function triggered' }
  }
)