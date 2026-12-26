import React, { useEffect, useState } from 'react';
import { useAssetPath } from '../../lib/asset-path';
import { gitlabRepoUrl, projects, moreLabs } from '../../data/resume';
import { ExternalIcon } from '../icons';

// Summarises GitLab stats generated at build time (scripts/fetch-gitlab-projects.js)
function repoMeta(stats) {
    if (!stats) return null;
    const parts = [];
    if (stats.lastActivityAt) {
        const updated = new Date(stats.lastActivityAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        parts.push(`Updated ${updated}`);
    }
    const languages = Object.entries(stats.languages || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, percent]) => `${name} ${Math.round(percent)}%`);
    return parts.concat(languages).join(' · ') || null;
}

export default function Projects() {
    const asset = useAssetPath();
    const statsUrl = asset("projects.json");
    const [stats, setStats] = useState({});

    useEffect(() => {
        fetch(statsUrl)
            .then((response) => (response.ok ? response.json() : {}))
            .then(setStats)
            .catch(() => setStats({}));
    }, [statsUrl]);

    return (
        <div className="px-4 md:px-8 py-6">
            <h2 className="section-header text-2xl md:text-3xl text-center mb-8">Projects</h2>

            <div className="max-w-3xl mx-auto space-y-4">
                <div className="text-center mb-6">
                    <p className="text-gray-300">
                        Selected technical projects from my{" "}
                        <span className="gradient-text font-semibold">personal labs & PoCs</span>
                    </p>
                </div>

                {projects.map((project) => {
                    const meta = repoMeta(stats[project.repo]);
                    return (
                        <div key={project.repo} className="glass-card p-4 md:p-5 hover-lift">
                            <h3 className="text-lg font-bold text-white mb-2">{project.title}</h3>
                            <p className="text-sm text-gray-300 leading-relaxed mb-3">{project.description}</p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <a
                                    href={gitlabRepoUrl(project.repo)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors inline-flex items-center gap-1"
                                >
                                    Repo: {project.repo}
                                    <ExternalIcon className="w-3 h-3" />
                                </a>
                                {meta && <span className="text-xs text-gray-400">{meta}</span>}
                            </div>
                        </div>
                    );
                })}

                <div className="glass-card p-4 md:p-5">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">More labs</h3>
                    <div className="flex flex-wrap gap-2">
                        {moreLabs.map((lab) => (
                            <a
                                key={lab.repo}
                                href={gitlabRepoUrl(lab.repo)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="skill-badge"
                            >
                                {lab.title}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
