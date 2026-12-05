import {createGoogleIdentityVerifier} from '../auth/google-runtime.js';
import {IdentityGate} from '../auth/identity-gate.js';
import type {IdentityVerifier} from '../auth/types.js';
import {loadYosRuntimeConfig, type Environment} from '../config.js';
import type {FetchLike} from '../http.js';
import {allowedOrigin, bearerToken, secureJson, type CorsOptions} from '../api/shared.js';
import {loadNotionTaxiMonth, validTaxiMonth} from './month.js';

export interface TaxiMonthOptions extends CorsOptions {
  identityVerifier: IdentityVerifier;
  identityGate: IdentityGate;
  notionToken: string;
  dataSourceId: string;
  fetchImpl?: FetchLike;
}

export function createTaxiMonthHandler(options: TaxiMonthOptions): (request: Request) => Promise<Response> {
  return async request => {
    const origin = allowedOrigin(request, options);
    if (origin === null || !origin) return secureJson({error:'Origin not allowed'},403,null);
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{
      'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS',
      'Access-Control-Allow-Headers':'Authorization','Cache-Control':'no-store','Vary':'Origin'
    }});
    if (request.method !== 'GET') return secureJson({error:'Read only'},405,origin,{Allow:'GET, OPTIONS'});
    try {
      const identity = await options.identityVerifier.verify(bearerToken(request));
      await options.identityGate.authorize(identity);
    } catch { return secureJson({error:'Authentication failed'},401,origin); }
    const month = new URL(request.url).searchParams.get('month') ?? '';
    if (!validTaxiMonth(month)) return secureJson({error:'Invalid month'},400,origin);
    if (!options.notionToken || !options.dataSourceId) return secureJson({error:'Taxi Notion source not configured'},503,origin);
    try {
      return secureJson(await loadNotionTaxiMonth({month,notionToken:options.notionToken,
        dataSourceId:options.dataSourceId,fetchImpl:options.fetchImpl??fetch}),200,origin);
    } catch { return secureJson({error:'Taxi Notion source unavailable'},503,origin); }
  };
}

export function createProductionTaxiMonthHandler(environment: Environment) {
  const config=loadYosRuntimeConfig(environment);
  return createTaxiMonthHandler({
    allowedOrigins:config.allowedOrigins,
    identityVerifier:createGoogleIdentityVerifier(config.googleClientId),
    identityGate:new IdentityGate({expectedAudience:config.googleClientId,allowedSubjectHash:config.allowedSubjectHash,requireEmailVerified:true}),
    notionToken:environment.YOS_NOTION_API_TOKEN?.trim()??'',
    dataSourceId:environment.YOS_NOTION_TAXI_DATA_SOURCE_ID?.trim()??''
  });
}
