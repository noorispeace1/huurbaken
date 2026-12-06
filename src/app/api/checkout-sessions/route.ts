import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getStripe } from '../../../lib/stripe'

export async function POST(request: NextRequest) {
  try {
    const body: any = await request.json();
    const { propertyId, propertyTitle, monthlyRent, userName, email, phone, bookingDate, additionalNotes } = body;
    
    const headersList = await headers()
    const origin = headersList.get('origin')

    // Create Checkout Sessions dynamically based on the booking details
      const isSubscription = propertyId && propertyId.startsWith('sub_');
      const existingBookingId = body.existingBookingId || '';
      const success_url = isSubscription 
        ? `${origin}/dashboard/subscription?success=true&session_id={CHECKOUT_SESSION_ID}&propertyId=${propertyId}`
        : `${origin}/dashboard/success?success=true&session_id={CHECKOUT_SESSION_ID}&propertyId=${propertyId}&propertyTitle=${encodeURIComponent(propertyTitle)}&monthlyRent=${monthlyRent}&userName=${encodeURIComponent(userName)}&email=${encodeURIComponent(email)}&phone=${phone}&bookingDate=${bookingDate}&additionalNotes=${encodeURIComponent(additionalNotes || '')}&existingBookingId=${existingBookingId}`;
      const cancel_url = isSubscription
        ? `${origin}/dashboard/subscription?payment_cancelled=true`
        : `${origin}/dashboard/tenant/my-bookings?payment_cancelled=true`;
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.create({
        customer_email: email,
        line_items: [
          {
            price_data: {
              currency: 'eur',
              product_data: {
                name: propertyTitle || 'Huurbaken Service',
                description: isSubscription ? 'Owner Subscription Plan' : `Booking for ${propertyTitle || 'Property'}`,
              },
              unit_amount: Math.round(Number(String(monthlyRent || 0).replace(/,/g, '')) * 100) || 0,
            },
            quantity: 1,
          },
        ],
        metadata: {
          propertyId: propertyId || '',
          userName: userName || '',
          phone: phone || '',
          bookingDate: bookingDate || '',
        },
        mode: 'payment',
        success_url,
        cancel_url,
      });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe Session Creation Error:", err);
    return NextResponse.json(
      { error: err.message },
      { status: err.statusCode || 500 }
    )
  }
}