import React from 'react';
import { useAssetPath } from '../../lib/asset-path';
import { profile, links } from '../../data/resume';
import { DownloadIcon, ExternalIcon } from '../icons';

export default function Resume() {
    const asset = useAssetPath();
    const url = asset(links.resume);

    return (
        <div className="h-full w-full flex flex-col">
            {/* Most phone browsers can't show a PDF in an iframe. Left padding clears the menu button. */}
            <div className="flex flex-wrap items-center justify-end gap-2 py-2 pr-3 pl-12 md:pl-3 bg-ub-cool-grey/60 border-b border-white/10">
                <a href={url} target="_blank" rel="noopener noreferrer" className="btn-secondary !py-1 !px-3 gap-1 text-xs">
                    Open PDF
                    <ExternalIcon className="w-3 h-3" />
                </a>
                <a href={url} download className="btn-primary !py-1 !px-3 gap-1 text-xs">
                    Download
                    <DownloadIcon className="w-3 h-3" />
                </a>
            </div>
            <iframe className="w-full flex-1 min-h-0" src={url} title={`${profile.name} Resume`} />
        </div>
    );
}
