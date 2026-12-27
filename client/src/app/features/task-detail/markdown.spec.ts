import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders headings, lists, inline code and fenced code', () => {
    const html = renderMarkdown('#### Title\n- one\n- `two`\n\n```ts\nconst a = 1 < 2;\n```');
    expect(html).toContain('<h4>Title</h4>');
    expect(html).toContain('<li><code>two</code></li>');
    expect(html).toContain('<pre><code>const a = 1 &lt; 2;');
  });
  it.each([
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '[x](javascript:alert(1))',
    '<a href="java&#115;cript:alert(1)">x</a>',
    '<svg onload=alert(1)>',
    '<iframe src="//evil.test"></iframe>',
  ])('removes active content from %s', (source) => {
    expect(renderMarkdown(source)).not.toMatch(/<script|onerror|onload|javascript:|<iframe|<svg/i);
  });
  it('opens links in a new tab without an opener', () => {
    expect(renderMarkdown('[docs](https://example.com)')).toMatch(/target="_blank" rel="noopener noreferrer"/);
  });
});
