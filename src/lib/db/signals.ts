import { prisma } from "@/lib/prisma";

export type Signal = {
  id: string;
  fixture_id: number;
  market: string;
  selection: string;
  confidence_score: number;
  expected_value: number;
  algorithm_version: string;
  input_snapshot: Record<string, unknown> | null;
  outcome: string | null;
  generated_at: Date;
  description?: string;
};

export async function getTopSignals(limit = 10, minConfidence = 55): Promise<Signal[]> {
  return [];
}

export async function createSignal(data: Omit<Signal, 'id' | 'generated_at'>): Promise<Signal> {
  return {
    id: '',
    generated_at: new Date(),
    ...data,
  };
}
