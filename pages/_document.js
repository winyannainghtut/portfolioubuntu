import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                {/* The whole site is dark: native scrollbars and form controls should match */}
                <meta name="color-scheme" content="dark" />
                {/*
                  * Next waits for _clientMiddlewareManifest.js before it hydrates, and gives up for good
                  * after 3.8 s: on a slow connection the desktop stayed on the boot screen. A static
                  * export has no middleware, so the answer is known now.
                  */}
                <script dangerouslySetInnerHTML={{ __html: 'self.__MIDDLEWARE_MATCHERS=[]' }} />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    )
}
