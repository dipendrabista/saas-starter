/**
 * Stripe Client Module
 *
 * This module initializes and exports the Stripe client.
 * Copy this file to your new project and update the environment variables.
 */

import Stripe from 'stripe';
import { STRIPE_CONFIG } from './config';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: STRIPE_CONFIG.API_VERSION,
  typescript: true,
});

// Export the client for use in other modules
export default stripe;
