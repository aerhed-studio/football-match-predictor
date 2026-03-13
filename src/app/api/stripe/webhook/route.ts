import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { updateUserTierByStripeCustomerId, updateUserSubscriptionStatusByStripeCustomerId } from '@/lib/db/users'

export async function POST(req: Request) {
  const rawBody = await req.text()
  const signature = req.headers.get('stripe-signature')!

  let event

  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error(`Webhook error: ${err}`)
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    )
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object
        if (subscription.status === 'active') {
          await updateUserTierByStripeCustomerId(subscription.customer as string, 'pro')
          await updateUserSubscriptionStatusByStripeCustomerId(subscription.customer as string, 'active')
        }
        break
      }

      case 'customer.subscription.deleted': {
        await updateUserTierByStripeCustomerId(event.data.object.customer as string, 'free')
        await updateUserSubscriptionStatusByStripeCustomerId(event.data.object.customer as string, 'canceled')
        break
      }

      case 'invoice.payment_failed': {
        await updateUserSubscriptionStatusByStripeCustomerId(event.data.object.customer as string, 'past_due')
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Webhook handler error:', err)
    return NextResponse.json(
      { error: 'Webhook handler error' },
      { status: 500 }
    )
  }
}
