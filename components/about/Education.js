import React from 'react';
import { education } from '../../data/resume';
import { GraduationCapIcon } from '../icons';

export default function Education() {
    return (
        <div className="px-4 md:px-8 py-6">
            <h2 className="section-header text-2xl md:text-3xl text-center mb-8">Education</h2>

            <div className="max-w-2xl mx-auto space-y-4">
                {education.map((degree) => (
                    <div key={degree.id} className="glass-card p-6">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-full bg-ub-orange/20 flex items-center justify-center flex-shrink-0">
                                <GraduationCapIcon className="w-6 h-6 text-ub-orange" />
                            </div>
                            <div>
                                <h3 className="text-lg md:text-xl font-bold text-white">
                                    {degree.title}
                                </h3>
                                <p className="text-gray-300">{degree.school}</p>
                                <p className="text-sm text-gray-400 mt-1">{degree.period}</p>
                                {degree.tag && (
                                    <span className="inline-block mt-2 text-xs bg-white/10 text-gray-300 px-2 py-1 rounded">
                                        {degree.tag}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
