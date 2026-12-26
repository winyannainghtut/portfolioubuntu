// next/link's CommonJS build doesn't load under the vmThreads pool; a plain anchor will do
export default function Link({ href, children, ...props }) {
    return <a href={href} {...props}>{children}</a>;
}
