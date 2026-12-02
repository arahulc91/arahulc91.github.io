/**
 * Markdown Blog Loader
 * Fetches and parses markdown blog posts from the blogs folder
 */

class MarkdownBlogLoader {
  constructor() {
    this.blogs = [];
  }

  /**
   * Parse frontmatter from markdown content
   * @param {string} content - Full markdown content
   * @returns {object} - { frontmatter, body }
   */
  parseFrontmatter(content) {
    const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (!match) {
      return { frontmatter: {}, body: content };
    }

    const frontmatterStr = match[1];
    const body = match[2];

    const frontmatter = {};
    frontmatterStr.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length > 0) {
        frontmatter[key.trim()] = valueParts.join(':').trim();
      }
    });

    return { frontmatter, body };
  }

  /**
   * Get a list of all markdown files in the blogs folder
   * @returns {Promise<string[]>} - Array of file names
   */
  async getBlogFileList() {
    try {
      const response = await fetch('./blogs/');
      const html = await response.text();
      
      // Parse HTML to extract markdown file names
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const links = Array.from(doc.querySelectorAll('a'))
        .map(a => a.textContent)
        .filter(name => name.endsWith('.md'));

      return links;
    } catch (err) {
      console.warn('Could not fetch file list directly. Using fallback method.');
      return this.getFallbackBlogList();
    }
  }

  /**
   * Fallback: Try to fetch from a manifest file or use predefined list
   * @returns {Promise<string[]>}
   */
  async getFallbackBlogList() {
    try {
      // Try to load from a manifest file if it exists
      const response = await fetch('./blogs/manifest.json');
      if (response.ok) {
        const data = await response.json();
        return data.blogs || [];
      }
    } catch (err) {
      console.log('No manifest file found');
    }
    return [];
  }

  /**
   * Fetch and parse a single markdown blog post
   * @param {string} fileName - Name of the markdown file
   * @returns {Promise<object>} - Parsed blog post
   */
  async fetchBlog(fileName) {
    try {
      const response = await fetch(`./blogs/${fileName}`);
      if (!response.ok) throw new Error(`Failed to fetch ${fileName}`);

      const content = await response.text();
      const { frontmatter, body } = this.parseFrontmatter(content);

      // Parse tags
      const tags = frontmatter.tags
        ? frontmatter.tags.split(',').map(tag => tag.trim())
        : [];

      return {
        title: frontmatter.title || 'Untitled',
        date: frontmatter.date || new Date().toISOString().split('T')[0],
        readTime: frontmatter.readTime || Math.ceil(body.split(/\s+/).length / 200),
        tags: tags,
        description: frontmatter.description || body.substring(0, 150),
        body: body,
        url: `./blogs/${fileName}`,
        fileName: fileName
      };
    } catch (err) {
      console.error(`Error fetching blog ${fileName}:`, err);
      return null;
    }
  }

  /**
   * Load all blogs from the blogs folder
   * @returns {Promise<array>} - Array of blog posts
   */
  async loadAllBlogs() {
    try {
      const fileList = await this.getBlogFileList();
      
      if (fileList.length === 0) {
        console.warn('No blog files found');
        return [];
      }

      const blogs = await Promise.all(
        fileList.map(file => this.fetchBlog(file))
      );

      // Filter out failed loads and sort by date (newest first)
      this.blogs = blogs
        .filter(blog => blog !== null)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      return this.blogs;
    } catch (err) {
      console.error('Error loading blogs:', err);
      return [];
    }
  }

  /**
   * Get a specific number of latest blogs
   * @param {number} count - Number of blogs to return
   * @returns {array} - Array of blog posts
   */
  getLatest(count = 6) {
    return this.blogs.slice(0, count);
  }

  /**
   * Search blogs by tag
   * @param {string} tag - Tag to search for
   * @returns {array} - Matching blog posts
   */
  searchByTag(tag) {
    return this.blogs.filter(blog =>
      blog.tags.some(t => t.toLowerCase() === tag.toLowerCase())
    );
  }

  /**
   * Search blogs by keyword in title or description
   * @param {string} keyword - Keyword to search for
   * @returns {array} - Matching blog posts
   */
  search(keyword) {
    const lower = keyword.toLowerCase();
    return this.blogs.filter(blog =>
      blog.title.toLowerCase().includes(lower) ||
      blog.description.toLowerCase().includes(lower)
    );
  }
}

// Export for use in HTML
const blogLoader = new MarkdownBlogLoader();
