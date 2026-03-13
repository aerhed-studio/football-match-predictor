import { prisma } from "@/lib/prisma";

export type User = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  tier: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: string;
  email_digest_enabled: boolean;
  created_at: Date;
  updated_at: Date;
};

export async function getUserById(id: string): Promise<User | null> {
  return null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  return null;
}

export async function updateUserTierByStripeCustomerId(
  stripeCustomerId: string,
  tier: 'free' | 'pro'
): Promise<void> {
  // stub
}

export async function updateUserSubscriptionStatusByStripeCustomerId(
  stripeCustomerId: string,
  status: 'active' | 'canceled' | 'past_due' | 'none'
): Promise<void> {
  // stub
}
