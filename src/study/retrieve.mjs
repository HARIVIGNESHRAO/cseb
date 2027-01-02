import MiniSearch from 'minisearch';

const skip = new Set(('a an the i you do does can could would please tell me show explain define describe list discuss give what when why who how is are was were there in at of for to on from and or with this that these those it its them about more details detail unit notes my any some previous exam exams papers paper questions question past asked examples example elaborate which where covered covers cover under come topics topic study learn work works help used use using affect related mention mean means simple terms words language concept role purpose important importance need must find solve practice include included contain contains called understand briefly outline basics useful practicalities really exactly also our we by as an into be been being should will may exam').split(' '));
function stem(w) {
  if (w.length > 5 && w.endsWith('ies')) return w.slice(0,-3)+'y';
  if (w.length > 3 && /[^siu]s$/.test(w)) w = w.slice(0,-1);
  if (w.length > 6 && w.endsWith('ment')) return w.slice(0,-4);
  return w;
}
const sequence = text => (text.toLowerCase().match(/[a-z0-9]+/g) || [])
  .filter(w => !skip.has(w)).map(stem);
const words = text => [...new Set(sequence(text))];

// Strip conversational framing without relaxing the subject keywords.
const facet = /^(advantage|disadvantage|benefit|limitation|characteristic|feature|application|drawback|property|step|type)$/;
function interpret(query) {
  const text = query.toLowerCase()
    .replace(/\b(?:in (?:plain|simple|easy) (?:english|language|terms|words)|in (?:short|brief|a nutshell)|step by step)\b/g, ' ')
    .replace(/\b(?:walk (?:me|us) through|break (?:it )?down|help me understand|i(?: am|'m) (?:confused|unsure|curious) about)\b/g, ' ')
    .replace(/\b(?:(?:the )?differences? between|compare|versus|vs)\b/g, ' ');
  const base = words(text);
  return { base, topic: base.filter(t => !facet.test(t)) };
}

// Second pass for explanatory questions only. Keep every subject anchor,
// including unknown nouns, and require them together in one short passage.
function anchors(query) {
  const framing = query.toLowerCase()
    .replace(/\bwhat (?:happens )?if\b/g, ' ')
    .replace(/\b(?:just|immediately|right) (?:before|after)\b/g, ' ');
  const text = framing.replace(/\b(?:system|server|process|machine) (?:fails|crashes)\b/g, 'failure')
    .replace(/\b(?:tell|know|determine) (?:when|whether)\b/g, ' ')
    .replace(/\b(?:needs?|requires?|protects?|helps?)\b/g, ' ')
    .replace(/\b(?:slow|fast)(?:er|est)?\b/g, ' ')
    .replace(/\b(\w+ed) input\b|\b(\w+) count\b/g, '$1$2');
  return { keys:interpret(text).base, total:interpret(framing).base.length };
}

// Query-side variants only. Never discard an unmatched domain keyword.
function variants(term) {
  const forms = [term];
  if (term.length >= 4) forms.push(term.replace(/e$/, '')+'ing',term+'ed');
  if (term.endsWith('ing')) forms.push(term.slice(0,-3),term.slice(0,-3)+'e');
  if (term === 'halving' || term === 'halve') forms.push('half');
  if (term === 'fail') forms.push('failure');
  // Resumption questions can be grounded in a pause and a subsequent signal.
  if (term === 'resume') forms.push('pause','paused','pausing');
  return forms;
}

function nearby(text, groups) {
  const tokens = sequence(text);
  return tokens.some((token,i) => {
    if (!groups.some(g => g.includes(token))) return false;
    const window = new Set(tokens.slice(i,i+36));
    return groups.every(g => g.some(t => window.has(t))) &&
      (!groups.some(g => g[0] === 'resume') || window.has('resume') ||
        ['signal','update','notify','notification','acknowledge'].some(t => window.has(t)));
  });
}

// End at a nearby sentence boundary rather than cutting a definition in half.
function passage(text, fragment, detail) {
  const offset = text.indexOf(fragment);
  if (offset < 0 || !fragment) return text.slice(0, detail ? 1600 : 440);
  if (detail) {
    const start = Math.max(0, offset - 300);
    return text.slice(start, start + 1600);
  }
  const before = text.slice(Math.max(0,offset-130),offset);
  const prefix = before.match(/[.!?]\s+([^.!?]+)$/)?.[1] || (offset < 130 ? before : '');
  const end = offset + fragment.length;
  const tail = /[.!?]$/.test(fragment) ? '' : text.slice(end,end+230).match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] || '';
  return text.slice(offset-prefix.length,end+tail.length).trim();
}

export function searchPack(pack) {
  const index = new MiniSearch({ fields: ['text'], storeFields: ['text','page','ocr'], tokenize: words });
  let id = 0;
  for (const row of pack.pages) {
    const tokens = [...row.text.matchAll(/\S+/g)];
    for (let offset = 0; offset < tokens.length; offset += 60) {
      index.add({ ...row, id: id++, text: row.text.slice(tokens[offset].index, tokens[offset+78]?.index).trim() });
    }
  }
  return (query, previous = '', prior, detail = false) => {
    if (/\b(predict\w*|forecast\w*|guaranteed|leak(?:ed)?|tomorrow|today|current time|right now)\b|\b(next|upcoming|future)\b.*\b(papers?|exams?|questions?)\b/i.test(query)) return null;
    if (/\b(?:your (?:name|age|identity)|who are you|will .*be asked)\b/i.test(query)) return null;
    const {base,topic} = interpret(query);
    const follow = /^(?:what (?:happens )?if)\b|\bit (?:can|should|will)\b/i.test(query) || /\b(its|them|these|those|that|this)\b|^and\b/i.test(query) ||
      (!topic.length && /\b(it|more|examples?|elaborate)\b/i.test(query));
    const context = previous && follow ? previous : '';
    if (follow && !topic.length && (!context || !prior)) return null;
    const subject = [...new Set([...words(context), ...topic])];
    const terms = [...new Set([...subject, ...base])];
    const wantsExample = /\bexamples?\b/i.test(query);
    const comparison = /\b(compare|differences?|versus|vs)\b/i.test(query);
    if (!terms.length || terms.every(t => t.length < 3)) return null;
    const explanatory = /\b(?:how|why|what|when|explain|describe)\b/i.test(query) && !comparison && !wantsExample;
    const matches = index.search(terms.join(' '), { combineWith: 'AND' })
      .filter(m => !explanatory || terms.length < 2 || nearby(m.text,terms.map(t=>[t])));
    if (!matches.length && explanatory) {
      const {keys,total} = anchors(query);
      const combined = [...new Set([...words(context), ...keys])];
      const required = combined.map(variants);
      if (keys.length >= 2 && keys.length * 2 >= total) {
        // At least one literal anchor must survive. Do not accept a
        // collection of approximate matches or weaken reviewed-answer lookup.
        const candidates = context && prior
          ? pack.pages.filter(p => p.page === prior.page && p.text.includes(prior.excerpt))
              .map(p => ({ ...p, text:prior.excerpt }))
          : index.search(combined.join(' '), { combineWith: 'OR' }).slice(0,24);
        const match = candidates.find(m => !m.ocr && words(m.text).some(t=>combined.includes(t)) && nearby(m.text, required));
        if (match) return { page:match.page, excerpt:match.text,
          topic:context || keys.join(' '), context, rank:0 };
      }
    }
    // Reward an intact phrase over separate exam questions sharing its terms.
    const phrase = ' ' + (subject.length ? subject : terms).join(' ') + ' ';
    function rank(hit) {
      const tokens = sequence(hit.text);
      const exact = (' ' + tokens.join(' ') + ' ').includes(phrase);
      let span = tokens.length;
      for (let i=0; i<tokens.length; i++) {
        if (!terms.includes(tokens[i])) continue;
        const end = Math.max(...terms.map(t => tokens.indexOf(t,i)));
        if (terms.every(t => tokens.indexOf(t,i) >= 0)) span = Math.min(span,end-i+1);
      }
      const definition = hit.text.split(/\b(?:is|are|refers to|means|defined as|consists of)\b/i).slice(0,-1)
        .some(s => sequence(s).slice(-subject.length).join(' ') === subject.join(' '));
      const example = /\b(?:example|e\.g\.|illustration|sample|output)\b|<[a-z]+[^>]*>/i.test(hit.text);
      const contrast = /\b(?:unlike|whereas|while|difference|compared|versus)\b/i.test(hit.text);
      const clutter = /\b(?:syllabus|references?|text books?|bibliography|table of contents)\b/i.test(hit.text);
      return 4 * Number(exact) + 2 * terms.length / span
        + (wantsExample ? 3 * Number(example) : comparison ? 3 * Number(contrast) : 2 * Number(definition))
        + Number(!!context && prior?.page === hit.page)
        - 4 * Number(clutter) - Number(!!hit.ocr) * .15;
    }
    const ranked = matches.map(hit => ({ hit, rank: rank(hit) }));
    ranked.sort((a, b) => b.rank - a.rank);
    const ordered = ranked.map(entry => entry.hit).filter(hit =>
      !context || !prior || hit.page !== prior.page || !prior.excerpt.includes(hit.text));
    const answer = !context && !wantsExample && !comparison && pack.answers.find(a => a.terms.some(label => {
      const keys = words(label);
      return terms.length === keys.length && keys.every(k => terms.includes(k));
    }));
    if (context && prior && !base.length) {
      const row = pack.pages.find(p => p.page === prior.page);
      const offset = row.text.indexOf(prior.excerpt);
      const rest = offset < 0 ? '' : row.text.slice(offset + prior.excerpt.length).trim();
      const next = ordered.find(m => m.page !== prior.page);
      if (rest.length > 80 && !row.ocr && !/^(?:unit|chapter|module)\s+[\divx]/i.test(rest) &&
          (words(rest.slice(0,440)).some(t => subject.includes(t)) || !next)) {
        return { page: row.page, excerpt: rest.slice(0,440).trim(), topic: previous, context };
      }
      if (!next) return null;
      return { page: next.page, excerpt: next.text, ocr: next.ocr, topic: previous, context };
    }
    if (context && prior && !ordered.length) {
      // A new question can target one sentence in a longer passage already shown.
      const sentence = prior.excerpt.split(/(?<=[.!?])\s+/).find(line => {
        const tokens = words(line);
        return line.length < prior.excerpt.length && terms.every(t => tokens.includes(t));
      });
      if (sentence) return { page: prior.page, excerpt: sentence, topic: previous, context, ocr: prior.ocr, rank: 1 };
      // A heading at the end of the previous excerpt may have its explanation below.
      const row = pack.pages.find(p => p.page === prior.page);
      const at = row?.text.indexOf(prior.excerpt) ?? -1;
      if (at < 0 || row.ocr) return null;
      const next = row.text.slice(at + prior.excerpt.length, at + prior.excerpt.length + 640).trim();
      if (next.length < 80 || !base.every(t => words(next).includes(t)) ||
          !subject.some(t => words(next).includes(t))) return null;
      return { page: row.page, excerpt: next, topic: previous, context, rank: 1 };
    }
    const best = ordered.find(m => m.page === answer?.page) ?? ordered[0];
    if (!best && !answer) return null;
    const page = answer?.page ?? best.page;
    const row = pack.pages.find(p => p.page === page);
    // Preserve the exact whitespace of the source, even across line breaks.
    const fragment = best?.page === page ? best.text : '';
    const excerpt = passage(row.text,fragment,detail);
    return { page, excerpt, rank: best ? rank(best) : 0, ocr: row.ocr, answer: answer?.text, topic: (subject.length ? subject : terms).join(' '), context };
  };
}
