import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const sig = headersList.get('stripe-signature')!;

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return NextResponse.json({ error: 'Webhook error' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const contributorId = session.metadata.contributorId;
    
    if (contributorId) {
        await prisma.contributor.update({
            where: { id: contributorId },
            data: { paid: true }
        });

        // Create Payment record
        await prisma.payment.create({
            data: {
                contributorId,
                stripePaymentId: session.payment_intent as string,
                status: 'succeeded'
            }
        });

        // Check if all paid
        const giftId = session.metadata.giftId;
        const gift = await prisma.gift.findUnique({
            where: { id: giftId },
            include: { contributors: true }
        });

        if (gift && gift.contributors.every(c => c.paid)) {
            await prisma.gift.update({
                where: { id: giftId },
                data: { status: 'ready' }
            });
        }
    }
  }

  return NextResponse.json({ received: true });
}
