/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Game, Product, PaymentMethod } from './types';

export const GAMES: Game[] = [
  {
    id: 'mobile-legends',
    name: 'Mobile Legends',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400',
    category: 'mobile',
    publisher: 'Moonton',
  },
  {
    id: 'free-fire',
    name: 'Free Fire',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=400',
    category: 'mobile',
    publisher: 'Garena',
  },
  {
    id: 'pubg-mobile',
    name: 'PUBG Mobile',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=400',
    category: 'mobile',
    publisher: 'Tencent Games',
  },
  {
    id: 'genshin-impact',
    name: 'Genshin Impact',
    image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?auto=format&fit=crop&q=80&w=400',
    category: 'mobile',
    publisher: 'HoYoverse',
  },
];

export const PRODUCTS: Product[] = [
  // Mobile Legends
  { id: 'ml-86', gameId: 'mobile-legends', name: '86 Diamonds', price: 20000, amount: 86, unit: 'Diamonds' },
  { id: 'ml-172', gameId: 'mobile-legends', name: '172 Diamonds', price: 40000, amount: 172, unit: 'Diamonds' },
  { id: 'ml-257', gameId: 'mobile-legends', name: '257 Diamonds', price: 60000, amount: 257, unit: 'Diamonds' },
  
  // Free Fire
  { id: 'ff-70', gameId: 'free-fire', name: '70 Diamonds', price: 10000, amount: 70, unit: 'Diamonds' },
  { id: 'ff-140', gameId: 'free-fire', name: '140 Diamonds', price: 20000, amount: 140, unit: 'Diamonds' },
  
  // Genshin
  { id: 'gi-60', gameId: 'genshin-impact', name: '60 Genesis Crystals', price: 15000, amount: 60, unit: 'Crystals' },
  { id: 'gi-300', gameId: 'genshin-impact', name: '300+30 Genesis Crystals', price: 75000, amount: 330, unit: 'Crystals' },
];

export const PAYMENT_METHODS = [
  { id: PaymentMethod.QRIS, name: 'QRIS (Auto)', description: 'OVO, Dana, GoPay, LinkAja', type: 'auto' },
  { id: PaymentMethod.BANK_TRANSFER, name: 'Bank Transfer (Auto)', description: 'BCA, Mandiri, BNI', type: 'auto' },
  { id: PaymentMethod.MANUAL, name: 'WhatsApp (Manual)', description: 'Contact Admin to pay', type: 'manual' },
];
