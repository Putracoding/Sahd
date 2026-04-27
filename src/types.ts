/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum TransactionType {
  DEPOSIT = 'deposit',
  TOPUP = 'topup',
  WITHDRAWAL = 'withdrawal',
}

export enum PaymentMethod {
  QRIS = 'qris',
  BANK_TRANSFER = 'bank_transfer',
  E_WALLET = 'e_wallet',
  MANUAL = 'manual',
}

export interface Game {
  id: string;
  name: string;
  image: string;
  category: 'mobile' | 'pc' | 'console';
  publisher: string;
}

export interface Product {
  id: string;
  gameId: string;
  name: string;
  price: number;
  originalPrice?: number;
  amount: number;
  unit: string;
}

export interface Transaction {
  id: string;
  userId: string;
  gameId?: string;
  productId?: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  paymentMethod: PaymentMethod;
  createdAt: Date;
  details?: Record<string, any>;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  balance: number;
  role: 'user' | 'admin';
}
