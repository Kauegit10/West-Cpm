
import { LoginResponse, ApiResponse, PlayerData, KeyData, LocationData } from '../types';

// Chave Mestra Fixa definida pelo proprietário
const MASTER_ACCESS_KEY = "426E73F44E";
const TARGET_URL = "https://kauecpmbot.squareweb.app/api";
const PROXY_URL = "https://corsproxy.io/?";

export class CPMApi {
  private authToken: string | null = null;

  constructor() {
    // A chave agora é fixa internamente para todos os usuários
  }

  setAuthToken(token: string) {
    this.authToken = token;
  }

  private async postRequest<T>(endpoint: string, payload: Record<string, string>): Promise<T> {
    const targetWithParams = `${TARGET_URL}/${endpoint}?key=${encodeURIComponent(MASTER_ACCESS_KEY)}`;
    const finalUrl = `${PROXY_URL}${encodeURIComponent(targetWithParams)}`;

    const body = new URLSearchParams();
    for (const [key, value] of Object.entries(payload)) {
      body.append(key, value);
    }

    try {
      const response = await fetch(finalUrl, {
        method: "POST",
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText || 'Erro no servidor'}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error in ${endpoint}:`, error);
      throw error;
    }
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    return this.postRequest<LoginResponse>("account_login", {
      "account_email": email,
      "account_password": password
    });
  }

  async getPlayerData(): Promise<ApiResponse<PlayerData>> {
    return this.postRequest<ApiResponse<PlayerData>>("get_data", {
      "account_auth": this.authToken || ""
    });
  }

  async setPlayerRank(): Promise<boolean> {
    const result = await this.postRequest<{ ok: boolean }>("set_rank", {
      "account_auth": this.authToken || ""
    });
    return result.ok;
  }

  async getKeyData(): Promise<KeyData> {
    const targetWithParams = `${TARGET_URL}/get_key_data?key=${encodeURIComponent(MASTER_ACCESS_KEY)}`;
    const finalUrl = `${PROXY_URL}${encodeURIComponent(targetWithParams)}`;
    
    const response = await fetch(finalUrl);
    if (!response.ok) throw new Error("Falha ao obter dados da chave");
    return response.json();
  }

  static async getClientLocation(): Promise<LocationData> {
    try {
      const response = await fetch("https://freeipapi.com/api/json");
      const data = await response.json();
      return {
        query: data.ipAddress || "0.0.0.0",
        city: data.cityName || "---",
        regionName: data.regionName || "---",
        countryCode: data.countryCode || "??",
        country: data.countryName || "---",
        zip: data.zipCode || "---"
      };
    } catch (e) {
      return { query: "0.0.0.0", city: "---", regionName: "---", countryCode: "??", country: "---", zip: "---" };
    }
  }
}
