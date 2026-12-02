import Razorpay from 'razorpay'
import { env } from '../config/env.config.js'

export const PRO_PRICE = 9900; //99
export const PRO_CURRENCY = 'INR'

export const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET
})