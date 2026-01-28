
export interface PlayerData {
  Name: string;
  localID: string;
  money: number;
  coin: number;
  [key: string]: any;
}

export interface KeyData {
  access_key: string;
  telegram_id: string;
  coins: number | string;
  is_unlimited: boolean;
}

export interface LocationData {
  query: string;
  city: string;
  regionName: string;
  countryCode: string;
  country: string;
  zip: string;
}

export interface LoginResponse {
  ok: boolean;
  auth?: string;
  error: number;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: number;
}

export interface ShopAccount {
  email: string;
  password?: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stockCount: number;
}
