// Markdown to HTML converter shared by blog.html and the in-page reader
function markdownToHtml(markdown) {
  let html = markdown;
  
  // Code blocks
  html = html.replace(/```([^\n]*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>');
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-slate-800 px-2 py-1 rounded text-slate-100">$1</code>');
  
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
  
  return html;
}
