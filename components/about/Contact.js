import React from 'react';
import { links } from '../../data/resume';
import { SITE_HOST } from '../../lib/site';
import { EmailIcon, LinkedInIcon, GitHubIcon, GitLabIcon, GlobeIcon, ExternalIcon } from '../icons';

const contacts = [
    { label: "Email", value: links.email, href: `mailto:${links.email}`, Icon: EmailIcon },
    { label: "LinkedIn", value: "linkedin.com/in/wynh", href: links.linkedin, external: true, Icon: LinkedInIcon },
    { label: "GitHub", value: "github.com/winyannainghtut", href: links.github, external: true, Icon: GitHubIcon },
    { label: "GitLab", value: "gitlab.com/winyannainghtut", href: links.gitlab, external: true, Icon: GitLabIcon },
    { label: "Portfolio", value: SITE_HOST, href: links.portfolio, external: true, Icon: GlobeIcon },
];

export default function Contact() {
    return (
        <div className="px-4 md:px-8 py-6">
            <h2 className="section-header text-2xl md:text-3xl text-center mb-8">Get In Touch</h2>

            <div className="max-w-xl mx-auto space-y-3">
                {contacts.map(({ label, value, href, external, Icon }) => (
                    <a
                        key={label}
                        href={href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        className="glass-card p-4 flex items-center gap-4 hover-lift group cursor-pointer block"
                    >
                        <div className="w-10 h-10 rounded-full bg-ub-orange/20 flex items-center justify-center text-ub-orange group-hover:bg-ub-orange group-hover:text-white transition-colors">
                            <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
                            <p className="text-white group-hover:text-ub-orange transition-colors">{value}</p>
                        </div>
                        {external && <ExternalIcon className="w-4 h-4 text-gray-500 group-hover:text-ub-orange transition-colors" />}
                    </a>
                ))}
            </div>

            <div className="max-w-xl mx-auto mt-8 text-center">
                <p className="text-sm text-gray-400">
                    I'm always open to discussing new opportunities, cloud architecture projects, or collaboration on DevOps initiatives. Feel free to reach out!
                </p>
            </div>
        </div>
    );
}
