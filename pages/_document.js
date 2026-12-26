import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                {/* The whole site is dark: native scrollbars and form controls should match */}
                <meta name="color-scheme" content="dark" />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    )
}
