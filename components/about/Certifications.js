import React from 'react';
import { certifications } from '../../data/resume';
import { ExternalIcon } from '../icons';

export default function Certifications() {
    return (
        <div className="px-4 md:px-8 py-6">
            <h2 className="section-header text-2xl md:text-3xl text-center mb-8">Certifications</h2>

            <div className="max-w-3xl mx-auto grid gap-4">
                {certifications.map((cert) => (
                    <div key={cert.id} className={`cert-card ${cert.featured ? 'featured' : ''}`}>
                        <div className="flex items-start justify-between gap-3">
                            {cert.badge ? (
                                <img
                                    className="w-14 h-14 object-contain flex-shrink-0"
                                    src={cert.badge}
                                    alt={`${cert.title} badge`}
                                    width={56}
                                    height={56}
                                    loading="lazy"
                                />
                            ) : (
                                <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0 text-2xl" aria-hidden="true">
                                    🎖️
                                </div>
                            )}
                            <div className="flex-1">
                                <h3 className="font-bold text-white text-base md:text-lg">{cert.title}</h3>
                                {cert.subtitle && (
                                    <p className="text-sm text-gray-400">{cert.subtitle}</p>
                                )}
                                <p className="text-sm text-gray-300 mt-1">{cert.org}</p>
                                {cert.tag && (
                                    <span className="inline-block mt-2 text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full font-medium">
                                        {cert.tag}
                                    </span>
                                )}
                            </div>
                            {cert.link && (
                                <a
                                    href={cert.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-shrink-0 text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                                >
                                    Verify
                                    <ExternalIcon className="w-3 h-3" />
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
