import React, { Component } from 'react';
import { trackPage } from '../../lib/analytics';
import * as storage from '../../lib/storage';
import { SECTIONS } from '../about';

const STORAGE_KEY = "about-section";
const MENU_ID = "about-sections-menu";
const findSection = (id) => SECTIONS.find((section) => section.id === id);

export class AboutWinYan extends Component {

    state = { activeId: "about", menuOpen: false };
    menuButton = React.createRef();

    componentDidMount() {
        const lastVisited = storage.get(STORAGE_KEY);
        this.showSection(findSection(lastVisited) ? lastVisited : "about");
    }

    showSection = (id) => {
        storage.set(STORAGE_KEY, id);
        trackPage(`/${id}`, findSection(id).label);
        this.setState({ activeId: id });
    }

    toggleMenu = () => {
        this.setState((state) => ({ menuOpen: !state.menuOpen }));
    }

    // The focused element is inside the menu, which is about to be hidden
    closeMenu = () => {
        this.setState({ menuOpen: false });
        this.menuButton.current.focus();
    }

    chooseSection = (id) => {
        this.showSection(id);
        if (this.state.menuOpen) this.closeMenu();
    }

    handleMenuKey = (event) => {
        if (event.key === "Escape" && this.state.menuOpen) this.closeMenu();
    }

    // Rendered twice (desktop sidebar + mobile dropdown), so items carry no DOM ids
    renderNavLinks = () => {
        return SECTIONS.map((section) => {
            const active = this.state.activeId === section.id;
            return (
                <button
                    key={section.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => this.chooseSection(section.id)}
                    className={`
                        ${active
                            ? "bg-ub-orange bg-opacity-100 hover:bg-opacity-95 focus-visible:outline-white"
                            : "hover:bg-gray-50 hover:bg-opacity-5"
                        }
                        w-36 md:w-full md:rounded-none rounded-sm cursor-default focus-visible:-outline-offset-2
                        py-2 duration-150 my-0.5 flex justify-start items-center
                        pl-2 md:pl-3 transition-all group
                    `}
                >
                    <img
                        className="w-3.5 md:w-4 opacity-80 group-hover:opacity-100 transition-opacity"
                        alt=""
                        src={section.icon}
                    />
                    <span className="ml-2 md:ml-2.5 text-gray-50 text-sm">{section.label}</span>
                </button>
            );
        });
    }

    render() {
        const { activeId, menuOpen } = this.state;
        const { Component: Section } = findSection(activeId);

        return (
            <div className="w-full h-full flex bg-ub-cool-grey text-white select-none relative">
                {/* Desktop Navigation */}
                <div className="md:flex hidden flex-col w-1/4 md:w-1/5 text-sm overflow-y-auto windowMainScreen border-r border-black/50 bg-gradient-to-b from-ub-cool-grey to-ub-grey/50">
                    <div className="p-3 border-b border-white/5">
                        <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Portfolio</span>
                    </div>
                    <nav aria-label="About sections" className="flex flex-col">
                        {this.renderNavLinks()}
                    </nav>
                </div>

                {/* Mobile Navigation */}
                <div className="md:hidden absolute top-2 left-2 z-20" onKeyDown={this.handleMenuKey}>
                    <button
                        ref={this.menuButton}
                        type="button"
                        aria-label="Sections menu"
                        aria-expanded={menuOpen}
                        aria-controls={MENU_ID}
                        onClick={this.toggleMenu}
                        className="flex flex-col items-center justify-center bg-ub-cool-grey/90 backdrop-blur-sm rounded-lg w-8 h-8 cursor-pointer hover:bg-ub-orange/20 transition-colors"
                    >
                        <span className="w-4 border-t border-white"></span>
                        <span className="w-4 border-t border-white my-1"></span>
                        <span className="w-4 border-t border-white"></span>
                    </button>
                    <nav
                        id={MENU_ID}
                        aria-label="About sections"
                        className={`
                            ${menuOpen ? "visible animateShow" : "invisible"}
                            text-xs absolute bg-ub-cool-grey/95 backdrop-blur-md py-1 px-1 rounded-lg
                            top-full mt-2 left-0 shadow-xl border border-white/10 z-30
                        `}
                    >
                        {this.renderNavLinks()}
                    </nav>
                </div>

                {/* Main Content */}
                <div className="flex flex-col w-3/4 md:w-4/5 justify-start items-center flex-grow bg-ub-grey overflow-y-auto windowMainScreen">
                    {/* On phones, section headings move clear of the menu button */}
                    <div className="w-full h-full [&_.section-header]:ml-8 md:[&_.section-header]:ml-0">
                        <Section />
                    </div>
                </div>
            </div>
        );
    }
}

export default AboutWinYan;

export const displayAboutWinYan = () => {
    return <AboutWinYan />;
}
