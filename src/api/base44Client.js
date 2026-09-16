import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const missingPublicParams = [
  ['VITE_BASE44_APP_ID', appId],
  ['VITE_BASE44_FUNCTIONS_VERSION', functionsVersion],
  ['VITE_BASE44_APP_BASE_URL', appBaseUrl],
].filter(([, value]) => !value).map(([name]) => name);

if (missingPublicParams.length > 0) {
  console.error(
    `[Base44] Missing public configuration: ${missingPublicParams.join(', ')}. ` +
    'Set these variables in the local environment and Vercel project settings.'
  );
}

export const base44 = createClient({
  appId,
  token: token ?? undefined,
  functionsVersion,
  appBaseUrl,
  options: {
    onError: (error) => {
      console.error('[Base44] API request failed:', error);
    },
  },
});
