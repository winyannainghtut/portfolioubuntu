import React from 'react';
import Link from 'next/link';
import { useAssetPath } from '../../lib/asset-path';
import { profile, links, aboutCards } from '../../data/resume';
import { LinkedInIcon, GitLabIcon, EmailIcon } from '../icons';

export default function About({ simpleViewLink = true }) {
    const asset = useAssetPath();

    return (
        <div className="flex flex-col items-center px-4 py-6 md:py-8">
            {/* Avatar with animated ring */}
            <div className="avatar-ring mb-4">
                <div className="w-24 md:w-32 bg-white rounded-full overflow-hidden">
                    <img className="w-full" src={asset("images/logos/bitmoji.png")} alt={profile.name} width={242} height={242} />
                </div>
            </div>

            {/* Name and Title */}
            <div className="text-center mb-6">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">
                    {profile.name}
                </h1>
                <p className="text-lg md:text-xl text-gray-300">
                    <span className="gradient-text font-bold">{profile.title}</span>
                </p>
            </div>

            {/* Divider */}
            <div className="w-32 md:w-48 h-px bg-gradient-to-r from-transparent via-ub-orange to-transparent mb-6"></div>

            {/* Bio Cards */}
            <div className="w-full max-w-2xl space-y-4 px-2">
                {aboutCards.map((card, index) => (
                    <div key={index} className="glass-card p-4 hover-lift">
                        <div className="flex items-start gap-3">
                            <span className="text-2xl">{card.icon}</span>
                            <p className="text-sm md:text-base text-gray-200 leading-relaxed">
                                {card.segments.map((segment, i) => (
                                    <span
                                        key={i}
                                        className={segment.strong ? "font-semibold text-white" : segment.highlight ? "text-ubt-gedit-orange font-medium" : undefined}
                                    >
                                        {segment.text}
                                    </span>
                                ))}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-3 mt-8">
                <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    <LinkedInIcon className="w-4 h-4 mr-2" />
                    LinkedIn
                </a>
                <a href={links.gitlab} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    <GitLabIcon className="w-4 h-4 mr-2" />
                    GitLab
                </a>
                <a href={`mailto:${links.email}`} className="btn-secondary">
                    <EmailIcon className="w-4 h-4 mr-2" />
                    Email
                </a>
            </div>

            {simpleViewLink && (
                <p className="mt-6 text-xs text-gray-400">
                    Prefer a plain page?{" "}
                    <Link href="/about/" className="text-ub-orange hover:underline">View the simple version</Link>
                </p>
            )}
        </div>
    );
}
