import dynamic from 'next/dynamic';
import AppLoading from './components/base/app_loading';

// Each app's code is downloaded when its window first opens.
// (next/dynamic needs the import() and the options written out at every call.)
const Chrome = dynamic(() => import('./components/apps/chrome'), { ssr: false, loading: AppLoading });
const Calc = dynamic(() => import('./components/apps/calc'), { ssr: false, loading: AppLoading });
const AboutWinYan = dynamic(() => import('./components/apps/winyan'), { ssr: false, loading: AppLoading });
const Tars = dynamic(() => import('./components/apps/tars'), { ssr: false, loading: AppLoading });
const Files = dynamic(() => import('./components/apps/files'), { ssr: false, loading: AppLoading });
const VsCode = dynamic(() => import('./components/apps/vscode'), { ssr: false, loading: AppLoading });
const Terminal = dynamic(() => import('./components/apps/terminal'), { ssr: false, loading: AppLoading });
const Spotify = dynamic(() => import('./components/apps/spotify'), { ssr: false, loading: AppLoading });
const Settings = dynamic(() => import('./components/apps/settings'), { ssr: false, loading: AppLoading });
const Trash = dynamic(() => import('./components/apps/trash'), { ssr: false, loading: AppLoading });
const Blog = dynamic(() => import('./components/apps/blog'), { ssr: false, loading: AppLoading });

const apps = [
    {
        id: "chrome",
        title: "Google Chrome",
        icon: './themes/Yaru/apps/chrome.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: true,
        screen: Chrome,
    },
    {
        id: "calc",
        title: "Calc",
        icon: './themes/Yaru/apps/calc.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: false,
        screen: Calc,
        windowWidth: 22,
        windowHeight: 50,
    },
    {
        id: "about-winyan",
        title: "About Win Yan",
        icon: './themes/Yaru/system/user-home.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: true,
        screen: AboutWinYan,
    },
    {
        id: "tars",
        title: "Ask TARS",
        icon: './themes/Yaru/apps/tars.svg',
        disabled: false,
        favourite: true,
        desktop_shortcut: true,
        screen: Tars,
    },
    {
        id: "files",
        title: "Files",
        icon: './themes/Yaru/system/folder.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: false,
        screen: Files,
    },
    {
        id: "vscode",
        title: "Visual Studio Code",
        icon: './themes/Yaru/apps/vscode.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: false,
        screen: VsCode,
    },
    {
        id: "terminal",
        title: "Terminal",
        icon: './themes/Yaru/apps/bash.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: false,
        screen: Terminal,
    },
    {
        id: "spotify",
        title: "Spotify",
        icon: './themes/Yaru/apps/spotify.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: false,
        screen: Spotify, // India Top 50 Playlist 😅
    },
    {
        id: "settings",
        title: "Settings",
        icon: './themes/Yaru/apps/gnome-control-center.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: false,
        screen: Settings,
    },
    {
        id: "trash",
        title: "Trash",
        icon: './themes/Yaru/system/user-trash-full.png',
        disabled: false,
        favourite: false,
        desktop_shortcut: true,
        screen: Trash,
    },
    {
        id: "github",
        title: "GitLab",
        icon: './themes/Yaru/apps/gitlab.svg',
        disabled: false,
        favourite: false,
        desktop_shortcut: true,
        isExternalApp: true,
        url: "https://gitlab.com/winyannainghtut",
    },
    {
        id: "linkedin",
        title: "LinkedIn",
        icon: './themes/Yaru/apps/linkedin.png',
        disabled: false,
        favourite: false,
        desktop_shortcut: true,
        isExternalApp: true,
        url: "https://www.linkedin.com/in/wynh/",
    },
    {
        id: "blog",
        title: "Blog",
        icon: './themes/Yaru/apps/blog.png',
        disabled: false,
        favourite: true,
        desktop_shortcut: true,
        screen: Blog,
    },
]

export default apps;
