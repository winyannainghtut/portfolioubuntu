import Document, { Html, Head, Main, NextScript } from 'next/document'

class MyDocument extends Document {
    static async getInitialProps(ctx) {
        const initialProps = await Document.getInitialProps(ctx)
        return { ...initialProps }
    }

    render() {
        return (
            <Html lang="en">
                <Head>
                    {/* Favicon and Icons */}
                    <link rel="icon" href="/images/logos/fevicon.svg" />
                    <link rel="apple-touch-icon" href="/images/logos/logo.png" />
                    <link rel="alternate" type="application/rss+xml" title="Win Yan Naing Htut - Blog" href="/rss.xml" />
                </Head>
                <body>
                    <Main />
                    <NextScript />
                </body>
            </Html>
        )
    }
}

export default MyDocument
