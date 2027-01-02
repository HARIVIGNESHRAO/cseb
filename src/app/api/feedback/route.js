import { NAME_REGEX, COMMENTS_REGEX } from '../../../feedbackRules.mjs';
import { fields, failure, Invalid, limit, script } from '../guards.mjs';

function cell(value, pattern) {
  if (typeof value !== 'string' || !pattern.test(value.trim())) throw new Invalid();
  const text = value.trim();
  return /^[=+@-]/.test(text) ? "'" + text : text;
}

export async function POST(request) {
  try {
    const {rating,comments,name} = await fields(request,['rating','comments','name']);
    if (!['string','number'].includes(typeof rating) || !/^[1-5]$/.test(String(rating))) throw new Invalid();
    const body = new URLSearchParams({rating,comments:cell(comments,COMMENTS_REGEX),name:cell(name,NAME_REGEX)});
    const url = script(process.env.GOOGLE_SHEETS_FEEDBACK_URL);
    limit('duplicate',body.toString(),2);
    limit('feedback','instance',120);
    const response = await fetch(url, {method:'POST',body,cache:'no-store',signal:AbortSignal.timeout(8000)});
    await response.body?.cancel();
    if (!response.ok) throw new Invalid(502);
    return Response.json({success:true});
  } catch (error) { return failure(error); }
}
