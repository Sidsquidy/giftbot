import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';

export async function POST(req: Request) {
  try {
    const { contributorId } = await req.json();
    
    const contributor = await prisma.contributor.findUnique({
        where: { id: contributorId },
        include: { gift: { include: { creator: true } } }
    });

    if (!contributor || !contributor.gift.creator.stripeConnectAccountId) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Contribution to ${contributor.gift.productTitle}`,
          },
          unit_amount: Math.round(contributor.amountOwed * 100), // cents
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/gift/${contributor.gift.id}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/gift/${contributor.gift.id}`,
      payment_intent_data: {
        application_fee_amount: Math.round(contributor.amountOwed * 100 * 0.05),
        transfer_data: {
          destination: contributor.gift.creator.stripeConnectAccountId,
        },
      },
      metadata: {
        contributorId: contributor.id,
        giftId: contributor.gift.id,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 });
  }
}
