import React from 'react';
import { experiences } from '../../data/resume';

export default function Experience() {
    return (
        <div className="px-4 md:px-8 py-6">
            <h2 className="section-header text-2xl md:text-3xl text-center mb-8">Work Experience</h2>

            <div className="max-w-3xl mx-auto space-y-6">
                {experiences.map((exp) => (
                    <div key={exp.id} className="timeline-item pl-6 pb-6">
                        <div className="glass-card p-4 md:p-5">
                            <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                                <div>
                                    <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                                        {exp.title}
                                        {exp.current && (
                                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                                                Current
                                            </span>
                                        )}
                                    </h3>
                                    <p className="text-ubt-gedit-orange font-medium text-sm md:text-base">
                                        {exp.company} • {exp.location}
                                    </p>
                                </div>
                                <span className="text-xs md:text-sm text-gray-400 bg-white/5 px-2 py-1 rounded">
                                    {exp.period}
                                </span>
                            </div>
                            <ul className="space-y-1.5">
                                {exp.highlights.map((item, i) => (
                                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                                        <span className="text-ub-orange mt-1">•</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
