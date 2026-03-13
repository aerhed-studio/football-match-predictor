import { getTopSignals } from '@/lib/db/signals';

export default async function Home() {
  const signals = await getTopSignals();

  return (
    <div>
      {signals.map((signal) => (
        <div key={signal.id}>{signal.description}</div>
      ))}
    </div>
  );
}