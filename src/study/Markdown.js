// Plain React nodes only. Links and page citations come from the catalog.
function inline(text) {
  return text.split(/(\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part,i) => {
    if (!(i%2)) return part;
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2,-2)}</strong>;
    if (part.startsWith('*')) return <em key={i}>{part.slice(1,-1)}</em>;
    return <code key={i}>{part.slice(1,-1)}</code>;
  });
}
const cells = line => line.trim().replace(/^\||\|$/g,'').split('|').map(s=>s.trim());

export default function Markdown({ text }) {
  const lines = text.split(/\r?\n/);
  const output = [];
  let i = 0;
  while (i < lines.length) {
    const key=i, line=lines[i++].trim();
    if (!line) continue;
    if (line.startsWith('```')) {
      const start=i;
      while (i<lines.length && !lines[i].trim().startsWith('```')) i++;
      output.push(<pre key={key}><code>{lines.slice(start,i++).join('\n')}</code></pre>);
    } else if (line.includes('|') && lines[i]?.includes('|') && cells(lines[i]).every(c=>/^:?-{3,}:?$/.test(c))) {
      i++;
      const rows=[];
      while (lines[i]?.includes('|')) rows.push(cells(lines[i++]));
      output.push(<div key={key} style={{overflowX:'auto'}}><table>
        <thead><tr>{cells(line).map((v,k)=><th key={k}>{inline(v)}</th>)}</tr></thead>
        <tbody>{rows.map((row,n)=><tr key={n}>{row.map((v,k)=><td key={k}>{inline(v)}</td>)}</tr>)}</tbody>
      </table></div>);
    } else if (/^(?:[-*+] |\d+\. )/.test(line)) {
      const ordered=/^\d/.test(line), List=ordered?'ol':'ul', prefix=ordered?/^\d+\. /:/^[-*+] /;
      const items=[line];
      while (i<lines.length && prefix.test(lines[i].trim())) items.push(lines[i++].trim());
      output.push(<List key={key}>{items.map((v,k)=><li key={k}>{inline(v.replace(prefix,''))}</li>)}</List>);
    } else if (/^#{1,6} /.test(line)) output.push(<h4 key={key}>{inline(line.replace(/^#+ /,''))}</h4>);
    else output.push(<p key={key}>{inline(line)}</p>);
  }
  return output;
}
