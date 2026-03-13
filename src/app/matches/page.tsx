import { getUpcomingFixtures } from '@/lib/db/fixtures';

export default async function MatchesPage() {
  const fixtures = await getUpcomingFixtures();

  return (
    <div>
      {fixtures.map((fixture) => (
        <div key={fixture.id}>{fixture.homeTeam} vs {fixture.awayTeam}</div>
      ))}
    </div>
  );
}