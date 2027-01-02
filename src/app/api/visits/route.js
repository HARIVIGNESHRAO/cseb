import { fields, failure, Invalid, limit, script, boundedJSON } from '../guards.mjs';

const localVisitors = new Set();

async function requestCounter(visitorId) {
  if (visitorId) limit('visitor',visitorId,30);
  limit('counter','instance',300,10000);
  const config = process.env.GOOGLE_SHEETS_VISITS_URL;
  if (!config && !process.env.VERCEL) {
    if (visitorId && localVisitors.size < 4096) localVisitors.add(visitorId);
    return localVisitors.size;
  }
  const scriptUrl = script(config);
  const response = await fetch(scriptUrl, {
    method: 'POST', // Send via POST to transmit the payload safely
    body: new URLSearchParams({ 
      action: 'track_visit', 
      visitorId: visitorId || '' 
    }),
    cache: 'no-store', signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error('Visit counter request failed.');
  }

  const data = await boundedJSON(response,16384).catch(() => { throw new Invalid(502); });
  if (!['string','number'].includes(typeof data?.count) || !/^\d+$/.test(String(data.count))) throw new Invalid(502);
  const count = Number(data.count);

  if (!Number.isSafeInteger(count)) {
    throw new Error('Visit counter returned an invalid count.');
  }

  return count;
}


async function handle(request) {
  try {
    const id = request ? (await fields(request,['visitorId'])).visitorId : '';
    if (request && (typeof id !== 'string' || !/^[a-f0-9]{32}$/i.test(id))) throw new Invalid();
    const count = await requestCounter(id);
    return Response.json({count},{headers:{'Cache-Control':'no-store'}});
  } catch (error) { return failure(error); }
}

export async function GET() { return handle(); }
export async function POST(request) { return handle(request); }
