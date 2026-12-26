import React from 'react';
import { skillCategories } from '../../data/resume';

export default function Skills() {
    return (
        <div className="px-4 md:px-8 py-6">
            <h2 className="section-header text-2xl md:text-3xl text-center mb-8">Technical Skills</h2>

            <div className="max-w-3xl mx-auto space-y-6">
                {/* Intro */}
                <div className="text-center mb-8">
                    <p className="text-gray-300">
                        My areas of expertise are{" "}
                        <span className="gradient-text font-semibold">
                            AWS Infrastructure, IaC & CI/CD, Platform Engineering & Network Engineering
                        </span>
                    </p>
                </div>

                {/* Skill Categories */}
                {skillCategories.map((category) => (
                    <div key={category.id} className="glass-card p-5">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <span>{category.icon}</span>
                            {category.title}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {category.skills.map((skill) => (
                                <span key={skill} className="skill-badge">{skill}</span>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Certification highlight */}
                <div className="text-center mt-8 p-4 bg-gradient-to-r from-ub-orange/10 via-ub-orange/20 to-ub-orange/10 rounded-lg border border-ub-orange/30">
                    <p className="text-gray-300">
                        <span className="font-semibold text-white">CNCF Kubestronaut</span>
                        {" "}(all 5 Kubernetes certifications),{" "}
                        <span className="font-semibold text-white">AWS DevOps Engineer – Professional</span>
                        {" "}and{" "}
                        <span className="font-semibold text-white">AWS Solutions Architect – Associate</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
