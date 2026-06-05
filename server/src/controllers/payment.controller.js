import Stripe from 'stripe';

const stripe = process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'mock_stripe_key'
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

export const createPaymentIntent = async (req, res, next) => {
  const { amount } = req.body;
  
  if (!amount) {
    return res.status(400).json({ success: false, message: 'Amount is required' });
  }

  try {
    // If stripe is mock or key is empty, return mock client secret
    if (!stripe) {
      return res.status(200).json({
        success: true,
        clientSecret: 'mock_stripe_client_secret_xyz123',
        message: 'Mock Stripe payment intent created.'
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // amount in cents
      currency: 'usd',
      metadata: { userId: req.user.id }
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    next(error);
  }
};

// Webhook endpoint to verify Stripe payment asynchronously
export const stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (!stripe) {
      return res.status(200).json({ received: true, mock: true });
    }

    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle successful payments
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    // Perform order status update logic here if asynchronous fulfillment is desired
    console.log(`PaymentIntent for ${paymentIntent.amount} was successful!`);
  }

  res.json({ received: true });
};
