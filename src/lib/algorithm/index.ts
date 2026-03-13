import { Fixture } from "@/lib/db/fixtures";
import { Signal } from "@/lib/db/signals";

export type GeneratedSignal = Omit<Signal, 'id' | 'generated_at'>;

export function generateSignalsForFixture(fixture: Fixture): GeneratedSignal[] {
  return [];
}
