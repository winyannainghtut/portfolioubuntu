import React from 'react';

// Shown while an app's code is downloading, and if the download fails
export default function AppLoading({ error, retry }) {
    if (error) {
        return (
            <div role="alert" className="h-full w-full flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-white">
                <p>This app could not be loaded. Check your connection.</p>
                <button type="button" onClick={retry} className="px-4 py-2 bg-ub-orange rounded font-medium">
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div role="status" aria-label="Loading" className="h-full w-full flex items-center justify-center">
            <span className="block w-8 h-8 rounded-full border-4 border-white/10 border-t-ub-orange animate-spin" />
        </div>
    );
}
