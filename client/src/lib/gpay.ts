// Google Pay TEST mode (SGD / SG) loader + Incognito Test Wallet fallback
// Ensures zero unhandled rejections or broken checkouts when testing in Incognito or offline.

export interface GooglePayTokenPayload {
  provider: 'google_pay_test' | 'incognito_test_wallet';
  environment: 'TEST';
  currencyCode: 'SGD';
  countryCode: 'SG';
  cardNetwork: string;
  cardLastFour: string;
  paymentToken: string;
  issuedAt: string;
}

interface GooglePaymentsClient {
  isReadyToPay(request: Record<string, unknown>): Promise<{ result: boolean }>;
  loadPaymentData(request: Record<string, unknown>): Promise<{
    paymentMethodData?: {
      description?: string;
      info?: { cardNetwork?: string; cardDetails?: string };
      tokenizationData?: { token?: string };
    };
  }>;
  createButton(options: {
    onClick: () => void;
    buttonColor?: 'default' | 'black' | 'white';
    buttonType?: 'buy' | 'pay' | 'checkout' | 'plain';
    buttonSizeMode?: 'static' | 'fill';
  }): HTMLElement;
}

declare global {
  interface Window {
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (config: { environment: 'TEST' | 'PRODUCTION' }) => GooglePaymentsClient;
        };
      };
    };
  }
}

const GPAY_SCRIPT_URL = 'https://pay.google.com/gp/p/js/pay.js';

const BASE_CARD_PAYMENT_METHOD = {
  type: 'CARD',
  parameters: {
    allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
    allowedCardNetworks: ['VISA', 'MASTERCARD'],
  },
  tokenizationSpecification: {
    type: 'PAYMENT_GATEWAY',
    parameters: {
      gateway: 'example',
      gatewayMerchantId: 'cartlahSgTestMerchant',
    },
  },
};

let loadPromise: Promise<boolean> | null = null;

export function loadGooglePayScript(timeoutMs = 3500): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.payments?.api?.PaymentsClient) return Promise.resolve(true);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean, failedEl?: HTMLScriptElement | null) => {
      if (!settled) {
        settled = true;
        if (!ok) {
          loadPromise = null;
          failedEl?.remove();
        }
        resolve(ok);
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GPAY_SCRIPT_URL}"]`);
    const timer = window.setTimeout(() => finish(false, existing), timeoutMs);

    if (existing) {
      existing.addEventListener(
        'load',
        () => {
          window.clearTimeout(timer);
          finish(Boolean(window.google?.payments?.api?.PaymentsClient), existing);
        },
        { once: true },
      );
      existing.addEventListener(
        'error',
        () => {
          window.clearTimeout(timer);
          finish(false, existing);
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      window.clearTimeout(timer);
      finish(Boolean(window.google?.payments?.api?.PaymentsClient), script);
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      finish(false, script);
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

export async function createGooglePayTestClient(): Promise<{
  ready: boolean;
  client: GooglePaymentsClient | null;
  reason?: string;
}> {
  const loaded = await loadGooglePayScript();
  if (!loaded || !window.google?.payments?.api?.PaymentsClient) {
    return {
      ready: false,
      client: null,
      reason: 'Google Pay JS SDK blocked or unavailable — Incognito Test Wallet ready',
    };
  }

  try {
    const client = new window.google.payments.api.PaymentsClient({ environment: 'TEST' });
    const res = await client.isReadyToPay({
      apiVersion: 2,
      apiVersionMinor: 0,
      allowedPaymentMethods: [
        {
          type: 'CARD',
          parameters: BASE_CARD_PAYMENT_METHOD.parameters,
        },
      ],
    });
    if (!res.result) {
      return {
        ready: false,
        client: null,
        reason: 'Browser reported Google Pay not ready — Incognito Test Wallet active',
      };
    }
    return { ready: true, client };
  } catch {
    return {
      ready: false,
      client: null,
      reason: 'Incognito / sandboxed context — using deterministic SGD Test Wallet',
    };
  }
}

export async function requestGooglePayTestPayment(
  client: GooglePaymentsClient,
  amountSgd: number,
  merchantName: string,
): Promise<GooglePayTokenPayload> {
  const paymentDataRequest = {
    apiVersion: 2,
    apiVersionMinor: 0,
    allowedPaymentMethods: [BASE_CARD_PAYMENT_METHOD],
    merchantInfo: {
      merchantName: `CartLah × ${merchantName}`,
    },
    transactionInfo: {
      totalPriceStatus: 'FINAL',
      totalPriceLabel: 'Total (AP2 Locked)',
      totalPrice: amountSgd.toFixed(2),
      currencyCode: 'SGD',
      countryCode: 'SG',
    },
  };

  const data = await client.loadPaymentData(paymentDataRequest);
  const rawToken = data.paymentMethodData?.tokenizationData?.token;
  if (!rawToken) throw new Error('Google Pay TEST returned no token');
  const cardNetwork = data.paymentMethodData?.info?.cardNetwork || 'VISA';
  const cardLastFour = data.paymentMethodData?.info?.cardDetails || '4242';

  return {
    provider: 'google_pay_test',
    environment: 'TEST',
    currencyCode: 'SGD',
    countryCode: 'SG',
    cardNetwork,
    cardLastFour,
    paymentToken: rawToken,
    issuedAt: new Date().toISOString(),
  };
}

export function createIncognitoTestWalletToken(amountSgd: number): GooglePayTokenPayload {
  const nonce = Math.random().toString(36).slice(2, 10).toUpperCase();
  return {
    provider: 'incognito_test_wallet',
    environment: 'TEST',
    currencyCode: 'SGD',
    countryCode: 'SG',
    cardNetwork: 'VISA',
    cardLastFour: '4242',
    paymentToken: `GPAY_TEST_SGD_${amountSgd.toFixed(2).replace('.', '_')}_${nonce}`,
    issuedAt: new Date().toISOString(),
  };
}
