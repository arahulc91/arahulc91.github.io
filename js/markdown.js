// Markdown to HTML converter shared by blog.html and the in-page reader
function markdownToHtml(markdown) {
  let html = markdown;
  
  // Stash code so later formatting rules (italics, headings, paragraphs) can't touch it
  const stash = [];
  const escapeHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const hold = (htmlPart) => `\u0000${stash.push(htmlPart) - 1}\u0000`;

  // Code blocks
  html = html.replace(/```([^\n]*)\n([\s\S]*?)```/g, (m, lang, code) =>
    hold(`<pre class="overflow-x-auto my-4 p-4 rounded bg-slate-800 text-slate-100 text-sm"><code class="language-${lang.trim()}">${escapeHtml(code)}</code></pre>`));

  // Inline code
  html = html.replace(/`([^`\n]+)`/g, (m, code) =>
    hold(`<code class="bg-slate-800 px-2 py-1 rounded text-slate-100">${escapeHtml(code)}</code>`));

  // Tables (header row, separator row, body rows)
  html = html.replace(/^(\|.+\|)[ \t]*\n\|[ \t:|-]+\|[ \t]*\n((?:\|.+\|[ \t]*(?:\n|$))+)/gm, (m, head, body) => {
    const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    const th = cells(head).map(c => `<th class="text-left px-4 py-2 border-b border-slate-600 text-violet-300">${c}</th>`).join('');
    const rows = body.trim().split('\n').map(r =>
      '<tr>' + cells(r).map(c => `<td class="px-4 py-2 border-b border-slate-700 text-slate-300 align-top">${c}</td>`).join('') + '</tr>'
    ).join('');
    return `<div class="overflow-x-auto my-4"><table class="w-full text-sm border-collapse"><thead><tr>${th}</tr></thead><tbody>${rows}</tbody></table></div>\n\n`;
  });

  // Headers
  html = html.replace(/^### (.*?)$/gm, '<h3 class="text-xl font-bold mt-6 mb-3 text-violet-400">$1</h3>');
  html = html.replace(/^## (.*?)$/gm, '<h2 class="text-2xl font-bold mt-8 mb-4 text-violet-300">$1</h2>');
  html = html.replace(/^# (.*?)$/gm, '<h1 class="text-3xl font-bold mt-10 mb-4 text-violet-200">$1</h1>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-50">$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong class="font-bold text-slate-50">$1</strong>');
  
  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em class="italic text-slate-200">$1</em>');
  html = html.replace(/_(.+?)_/g, '<em class="italic text-slate-200">$1</em>');
  
  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-violet-400 hover:text-violet-300 underline" target="_blank">$1</a>');
  
  // Lists - unordered
  html = html.replace(/^\* (.*?)$/gm, '<li class="ml-4">$1</li>');
  html = html.replace(/^\- (.*?)$/gm, '<li class="ml-4">$1</li>');
  html = html.replace(/(<li[^>]*>.*?<\/li>)/s, '<ul class="list-disc ml-4 my-3">$1</ul>');
  
  // Ordered lists
  html = html.replace(/^\d+\. (.*?)$/gm, '<li class="ml-4">$1</li>');
  
  // Blockquotes
  html = html.replace(/^> (.*?)$/gm, '<blockquote class="border-l-4 border-violet-500 pl-4 italic text-slate-300 my-3">$1</blockquote>');
  
  // Horizontal rules
  html = html.replace(/^---+$/gm, '<hr class="border-t border-slate-700 my-6">');
  
  // Line breaks for paragraphs
  html = html.replace(/\n\n/g, '</p><p class="text-slate-300 leading-relaxed mb-4">');
  html = '<p class="text-slate-300 leading-relaxed mb-4">' + html + '</p>';
  
  return html.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[Number(i)]);
}
