// The résumé sections shared by the desktop About app and the /about/ page
import About from './About';
import Experience from './Experience';
import Projects from './Projects';
import Certifications from './Certifications';
import Education from './Education';
import Skills from './Skills';
import Contact from './Contact';
import Resume from './Resume';

export { About, Experience, Projects, Certifications, Education, Skills, Contact, Resume };

// In menu order. The icons are relative paths, which only resolve on the desktop page (/).
export const SECTIONS = [
    { id: "about", label: "About Me", icon: "./themes/Yaru/status/about.svg", Component: About },
    { id: "experience", label: "Experience", icon: "./themes/Yaru/status/experience.svg", Component: Experience },
    { id: "projects", label: "Projects", icon: "./themes/Yaru/status/projects.svg", Component: Projects },
    { id: "certifications", label: "Certifications", icon: "./themes/Yaru/status/education.svg", Component: Certifications },
    { id: "education", label: "Education", icon: "./themes/Yaru/status/education.svg", Component: Education },
    { id: "skills", label: "Skills", icon: "./themes/Yaru/status/skills.svg", Component: Skills },
    { id: "contact", label: "Contact", icon: "./themes/Yaru/status/contact.svg", Component: Contact },
    { id: "resume", label: "Resume", icon: "./themes/Yaru/status/download.svg", Component: Resume },
];
