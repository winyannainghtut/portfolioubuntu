// TARS without a model: keyword answers built from the résumé, plus the Worker request shape
import {
    profile,
    links,
    experiences,
    projects,
    certifications,
    education,
    skillCategories
} from '../data/resume';

export const firstName = profile.name.split(" ").slice(0, 2).join(" ");

export const SUGGESTIONS = [
    "What does Win Yan do at NCS?",
    "Which certifications does Win Yan hold?",
    "Tell me about the Kubernetes projects",
    "How can I get in touch?",
];

// Limits enforced by workers/tars
const MAX_HISTORY = 20;
const MAX_MESSAGE_CHARS = 2000;

/** The conversation as the Worker accepts it: recent turns, starting with a user turn. */
export function toApiMessages(history) {
    const recent = history.slice(-MAX_HISTORY);
    const start = recent.findIndex((message) => message.role === "user");
    if (start === -1) return [];
    return recent.slice(start).map(({ role, content }) => ({ role, content: content.slice(0, MAX_MESSAGE_CHARS) }));
}

const wordsOf = (text) => text.toLowerCase().match(/[a-z0-9+#]+(?:-[a-z0-9+#]+)*/g) || [];

// Whole words (or phrases), allowing a plural "s": "available" must not match "lab"
function mentions(question, terms) {
    return terms.some((term) => question.includes(` ${term} `) || question.includes(` ${term}s `));
}

// Skill words too vague to identify a category on their own
const VAGUE = new Set(["api", "cd", "remote", "reusable", "security"]);

// "ECS/Fargate" is found by "ecs" or "fargate"; "Kong Gateway API" also by "kong"
function skillTerms(skill) {
    const parts = skill.replace("(labs)", "").split(/[/()]+/).map((part) => wordsOf(part).join(" ")).filter(Boolean);
    return [...parts, ...parts.map((part) => part.split(" ")[0])].filter((term) => !VAGUE.has(term));
}

const CATEGORY_TERMS = {
    "aws-and-cloud": ["aws"],
    "iac-and-cicd": ["iac", "ci", "cicd", "pipeline"],
};

// Only narrow down a question that is already about skills
const CATEGORY_HINTS = {
    "platform-labs": ["container", "platform"],
    "security-and-governance": ["security"],
    "observability-and-ops": ["monitoring", "observability"],
    "network-engineering": ["network", "networking"],
};

const list = (items) => items.map((item) => `- ${item}`).join("\n");

const emailAndLinkedIn = `email (${links.email}) or LinkedIn (${links.linkedin})`;

export function offlineAnswer(question) {
    const q = ` ${wordsOf(question).join(" ")} `;
    const has = (...terms) => mentions(q, terms);
    const current = experiences.find((exp) => exp.current);
    const givenName = wordsOf(firstName)[0];

    if (has("available", "availability", "notice period")) {
        return `I don't have details on ${firstName}'s availability. The best way to ask is by ${emailAndLinkedIn}.`;
    }
    if (has("contact", "email", "e-mail", "mail", "reach", "hire", "hiring", "linkedin", "github", "touch", "collaborate", "collaboration")
        || (has("gitlab") && has("profile", "account", "link", "url", "page", "where"))) {
        return `Best way to reach ${firstName}: ${links.email}. Also on LinkedIn (${links.linkedin}) and GitLab (${links.gitlab}).`;
    }
    if (has("cert", "certificate", "certification", "certified", "credential", "kubestronaut", "cka", "ckad", "cks", "kcna", "kcsa", "ccnp", "ccna")) {
        return `${firstName} holds:\n${list(certifications.map((c) => c.title))}`;
    }
    if (has("project", "lab", "repo", "repository", "repositories", "poc", "built", "build")) {
        return `Selected projects:\n${list(projects.map((p) => `${p.title}: ${p.description}`))}`;
    }
    if (has("educated", "education", "degree", "study", "studies", "studied", "studying", "university", "msc", "master", "bachelor", "school", "college", "graduate", "graduated")) {
        return list(education.map((e) => `${e.title}, ${e.school} (${e.period})`));
    }
    if (has("how long", "year")) {
        const first = experiences[experiences.length - 1];
        return `${firstName} has ${profile.yearsOfExperience} years of IT experience. Currently ${current.title} at ${current.company} (${current.period}); the earliest role listed is ${first.title} at ${first.company} (${first.period}).`;
    }
    if (has("location", "located", "based", "live", "living", "reside", "country", "city", "relocate", "relocation", "where is he", "where is she", "where are they", `where is ${givenName}`, `where s ${givenName}`)) {
        return `${firstName} is based in ${profile.location}.`;
    }

    const asksSkills = has("skill", "stack", "tech", "technology", "technologies", "tool", "familiar");
    const named = skillCategories.filter((category) =>
        has(...category.skills.flatMap(skillTerms), ...(CATEGORY_TERMS[category.id] || []))
        || (asksSkills && has(...(CATEGORY_HINTS[category.id] || [])))
    );
    if (asksSkills || named.length > 0) {
        const categories = named.length > 0 ? named : skillCategories;
        return list(categories.map((c) => `${c.title}: ${c.skills.join(", ")}`));
    }

    if (has("experience", "experienced", "job", "work", "worked", "working", "role", "position", "ncs", "career", "company", "companies", "employer", "current", "currently", "do")) {
        return `${firstName} is currently a ${current.title} at ${current.company} (${current.period}). Highlights:\n${list(current.highlights.slice(0, 3))}\n\nBefore that: ${experiences.slice(1).map((exp) => `${exp.title} at ${exp.company}`).join("; ")}.`;
    }
    return `${profile.summary}\n\nTry asking about experience, projects, certifications, skills, education or contact details.`;
}
