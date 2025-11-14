/**
 * Stripe Client Module
 *
 * This module initializes and exports the Stripe client.
 * Copy this file to your new project and update the environment variables.
 */

import Stripe from 'stripe';
import { STRIPE_CONFIG } from './config';

// Initialize Stripe client only if secret key is provided
export const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: STRIPE_CONFIG.API_VERSION,
      typescript: true,
    })
  : null;

// Export the client for use in other modules
export default stripe;
