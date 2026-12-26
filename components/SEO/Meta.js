import React from 'react';
import PageMeta from './PageMeta';
import { homeJsonLd } from './structured-data';

/** Head tags of the desktop home page */
export default function Meta() {
    return (
        <PageMeta
            title="Win Yan Naing Htut - Cloud & DevOps Engineer | Kubestronaut Portfolio"
            description="Win Yan Naing Htut's Portfolio - Cloud & DevOps Engineer and CNCF Kubestronaut with 9+ years of IT experience. AWS infrastructure in Singapore GCC/GCC+ environments, Terraform, GitLab CI/CD, IAM/OIDC and cloud security. Currently at NCS PTE Ltd, Singapore. Made with Ubuntu 20.04 theme by Next.js and Tailwind CSS."
            socialDescription="Cloud & DevOps Engineer and CNCF Kubestronaut with 9+ years of IT experience in AWS, Terraform, GitLab CI/CD and Kubernetes. Currently at NCS PTE Ltd, Singapore. Made with Ubuntu 20.04 theme."
            path="/"
            jsonLd={homeJsonLd()}
        >
            <meta name="keywords"
                content="Win Yan Naing Htut, Cloud Engineer, DevOps Engineer, Platform Automation, Kubestronaut, AWS DevOps Engineer Professional, Kubernetes, AWS, GCC, Terraform, GitLab CI/CD, Ansible, HashiCorp Vault, Network Engineer, Singapore, NCS PTE Ltd, ubuntu portfolio" />
        </PageMeta>
    );
}
