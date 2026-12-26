import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PostContent from '../../components/blog/PostContent';

const MARKDOWN = `# First

## Second

[out](https://example.com) [in](/about/) [anchor](#second)

![a diagram](/images/diagram.png)
`;

describe('PostContent', () => {
    it('renders markdown "#" headings as <h2>, leaving the <h1> to the page', () => {
        const { container } = render(<PostContent content={MARKDOWN} />);
        expect(container.querySelector('h1')).toBeNull();
        expect(screen.getByRole('heading', { level: 2, name: 'First' }).className).toBe('markdown-h1');
        expect(screen.getByRole('heading', { level: 2, name: 'Second' }).className).toBe('');
    });

    it('opens only external links in a new tab', () => {
        render(<PostContent content={MARKDOWN} />);
        const external = screen.getByRole('link', { name: 'out' });
        expect(external.getAttribute('target')).toBe('_blank');
        expect(external.getAttribute('rel')).toBe('noopener noreferrer');
        ['in', 'anchor'].forEach((name) => {
            expect(screen.getByRole('link', { name }).hasAttribute('target')).toBe(false);
        });
    });

    it('lazy-loads images', () => {
        render(<PostContent content={MARKDOWN} />);
        const image = screen.getByRole('img', { name: 'a diagram' });
        expect(image.getAttribute('loading')).toBe('lazy');
        expect(image.hasAttribute('node')).toBe(false);
    });
});
