import React, { Component } from 'react';
import dynamic from 'next/dynamic';
import { formatPostDate } from '../../lib/format';
import { takePendingPost } from '../../lib/deep-link';
import { trackPage, trackEvent } from '../../lib/analytics';
import { BLOG_TAGLINE } from '../../lib/site';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ComposeIcon, DocumentIcon } from '../icons';

// Markdown + syntax highlighting only loads when a post is opened, keeping the desktop's first load small
const PostContent = dynamic(() => import('../blog/PostContent'), {
    loading: () => <div className="text-gray-400">Loading post...</div>,
});

export class Blog extends Component {
    constructor() {
        super();
        this.state = {
            posts: [],
            selectedPost: null,
            loading: true,
        };
        this.backButton = React.createRef();
        this.postButtons = {};
    }

    componentDidMount() {
        this.fetchBlogPosts();
        trackPage("/blog", "Blog");
    }

    fetchBlogPosts = async () => {
        try {
            // Relative path so it also resolves when served from a GitHub Pages subpath
            const response = await fetch('./blog/posts.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const posts = await response.json();
            this.setState({ posts, loading: false });

            // Opened from a /?post=<slug> link
            const pendingSlug = takePendingPost();
            const pendingPost = pendingSlug && posts.find((post) => post.slug === pendingSlug);
            if (pendingPost) this.selectPost(pendingPost);
        } catch (error) {
            // Fall through to the "No Blog Posts Yet" screen
            console.warn('Error fetching blog posts:', error);
            this.setState({ posts: [], loading: false });
        }
    }

    selectPost = (post, onShown) => {
        this.setState({ selectedPost: post }, onShown);
        trackEvent('Blog', `Read post: ${post.title}`);
    }

    // The list and the post replace each other, so move focus along for keyboard users
    openFromList = (post) => {
        this.selectPost(post, () => this.backButton.current?.focus());
    }

    backToList = () => {
        const { slug } = this.state.selectedPost;
        this.setState({ selectedPost: null }, () => this.postButtons[slug]?.focus());
    }

    renderPostList = () => {
        if (this.state.loading) {
            return (
                <div className="flex flex-col items-center justify-center h-full">
                    <div className="spinner mb-4"></div>
                    <div className="text-gray-400">Loading posts...</div>
                </div>
            );
        }

        if (this.state.posts.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center h-full px-8 text-center">
                    <div className="w-20 h-20 rounded-full bg-ub-orange/20 flex items-center justify-center mb-4">
                        <ComposeIcon className="w-10 h-10 text-ub-orange" />
                    </div>
                    <div className="text-white text-xl font-semibold mb-2">No Blog Posts Yet</div>
                    <div className="text-gray-400 text-sm">
                        Check back later for updates!
                    </div>
                </div>
            );
        }

        return (
            <div className="h-full overflow-y-auto p-4 md:p-6 windowMainScreen select-none">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Blog</h1>
                    <p className="text-gray-400">{BLOG_TAGLINE}</p>
                </div>
                
                {/* Posts Grid */}
                <div className="max-w-3xl mx-auto space-y-4">
                    {this.state.posts.map((post) => (
                        <article key={post.slug} className="glass-card p-5 relative cursor-pointer hover-lift group">
                            <div className="flex items-start gap-4">
                                {/* Post Icon */}
                                <div className="w-12 h-12 rounded-lg bg-ub-orange/20 flex items-center justify-center flex-shrink-0 group-hover:bg-ub-orange/30 transition-colors">
                                    <DocumentIcon className="w-6 h-6 text-ub-orange" />
                                </div>

                                {/* Post Content */}
                                <div className="flex-1 min-w-0">
                                    <h2 className="text-lg md:text-xl font-semibold text-white group-hover:text-ub-orange transition-colors mb-1">
                                        {/* The ::after stretches the button, and its focus ring, over the whole card */}
                                        <button
                                            type="button"
                                            ref={(button) => { this.postButtons[post.slug] = button; }}
                                            onClick={() => this.openFromList(post)}
                                            className="text-left after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-ub-orange"
                                        >
                                            {post.title}
                                        </button>
                                    </h2>
                                    <p className="text-sm text-gray-400 mb-2">{formatPostDate(post.date)} · {post.readingTime} min read</p>
                                    <p className="text-gray-300 text-sm line-clamp-2">{post.excerpt}</p>
                                </div>

                                {/* Arrow */}
                                <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                                    <ChevronRightIcon className="w-5 h-5 text-ub-orange" />
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        );
    }

    renderPost = () => {
        const post = this.state.selectedPost;
        if (!post) return null;

        return (
            <div className="h-full overflow-y-auto p-4 md:p-6 windowMainScreen">
                <div className="max-w-3xl mx-auto">
                    {/* Back Button */}
                    <button
                        ref={this.backButton}
                        type="button"
                        onClick={this.backToList}
                        className="mb-6 text-ub-orange hover:text-orange-300 flex items-center gap-2 text-sm font-medium transition-colors group"
                    >
                        <ChevronLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Back to Posts
                    </button>
                    
                    {/* Post Header */}
                    <header className="mb-8">
                        <h1 className="text-2xl md:text-4xl font-bold text-white mb-3">{post.title}</h1>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                                <CalendarIcon className="w-4 h-4" />
                                {formatPostDate(post.date)}
                            </span>
                            <span>{post.readingTime} min read</span>
                            <a
                                href={`./blog/${post.slug}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ub-orange hover:underline"
                            >
                                Permalink ↗
                            </a>
                        </div>
                    </header>
                    
                    {/* Post Content */}
                    <PostContent content={post.content} />
                </div>
            </div>
        );
    }

    render() {
        return (
            <div className="h-full w-full bg-ub-grey text-white">
                {this.state.selectedPost ? this.renderPost() : this.renderPostList()}
            </div>
        );
    }
}

export const displayBlog = () => {
    return <Blog />;
}

export default Blog;
