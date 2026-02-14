export type MarketCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number | null;
  market_cap_rank: number | null;
};

const API_BASE = 'https://api.coingecko.com/api/v3';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchTopMarketCoins(): Promise<MarketCoin[]> {
  const url =
    `${API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1` +
    `&sparkline=false&price_change_percentage=24h`;

  const res = await fetch(url);
  return handleResponse<MarketCoin[]>(res);
}

export async function fetchMarketCoinsByIds(ids: string[]): Promise<MarketCoin[]> {
  if (!ids.length) return [];

  const url =
    `${API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${ids.length}&page=1` +
    `&sparkline=false&price_change_percentage=24h&ids=${encodeURIComponent(ids.join(','))}`;

  const res = await fetch(url);
  return handleResponse<MarketCoin[]>(res);
}

