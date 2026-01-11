import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { scrapeAmazonProduct } from '@/lib/amazon';
import { z } from 'zod';

const schema = z.object({
  url: z.string().url(),
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url, email } = schema.parse(body);

    // Scrape Amazon
    const product = await scrapeAmazonProduct(url);
    
    const productData = product || {
        title: 'Gift from Amazon',
        price: 0,
        image: '',
        url
    };

    // Find or create user
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({ data: { email } });
    }

    // Create Gift
    const gift = await prisma.gift.create({
      data: {
        creatorId: user.id,
        productUrl: productData.url,
        productTitle: productData.title,
        productImage: productData.image,
        totalPrice: productData.price,
        platformFee: productData.price * 0.05,
        status: 'draft',
      },
    });

    return NextResponse.json({ gift, user });
  } catch (error) {
    console.error('Error creating gift:', error);
    return NextResponse.json({ error: 'Failed to create gift' }, { status: 500 });
  }
}
