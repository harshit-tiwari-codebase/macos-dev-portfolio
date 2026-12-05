# macOS Dev Portfolio 🖥️

A cinematic, fully-functional macOS Sonoma-inspired portfolio built with **React 19**, **Framer Motion**, **GSAP**, and **Tailwind CSS v4**. This isn't just a showcase—it's an interactive operating system experience running in the browser.

> **Live Demo**: [macos-dev-portfolio.vercel.app](https://macos-dev-portfolio.vercel.app/)

---

## ✨ What Makes This Special

This portfolio reimagines the traditional resume/portfolio concept by recreating a **fully interactive macOS desktop** in the browser:

- **Window Management System** - Draggable windows with minimize, maximize, and close functionality
- **Desktop Environment** - Complete macOS Sonoma aesthetic with wallpapers, dock, control center
- **Full Operating System UI** - Boot screen, spotlight search, notifications, calculator, music player
- **Interactive CLI Terminal** - Execute commands, view file system simulation
- **Scroll-Driven Animations** - Git spine tracking your contributions, path animations
- **Real-time GitHub Integration** - Live PR status from GitHub API with caching
- **Responsive & Accessible** - Works on desktop, tablet, and mobile with full a11y suppor

---

## 🎯 Key Features

### 1. **Desktop Environment**
- Authentic macOS UI with accurate spacing and typography
- Draggable, resizable window manager (using `react-rnd`)
- Multi-window state management with z-index layering
- Control Center & Notification Center
- Spotlight search functionality
- Desktop icons & dock navigation

### 2. **Windows & Applications**
| Window | Purpose |
|--------|---------|
| **Projects** | Interactive showcase of your projects with descriptions |
| **GitHub** | Live GitHub activity feed and repository browser |
| **Music Player** | Audio player with current track display |
| **Terminal/CLI** | Interactive command-line interface simulation |
| **Resume** | PDF resume viewer |
| **Skills** | Tech stack showcase with categorized filters |
| **Achievements** | Certifications and recognitions |
| **Calendar** | GitHub contribution calendar heatmap |
| **AI Chat** | Gemini API-powered chatbot |
| **Blog** | Markdown-based blog post viewer |
| **Notes** | Quick note-taking app |
| **Finder** | File system browser |

### 3. **Story/Portfolio Page**
A beautiful long-form portfolio experience featuring:
- **Hero Section** - Animated name entrance with scroll tracking
- **About/Background** - Your journey and philosophy
- **Process** - How you approach developmen
- **Education & Recognition** - Academic credentials
- **Open Source Ledger** - Interactive PR timeline with live GitHub status
- **Tech Stack** - Skills with category filters and hover animations
- **Selected Work** - Project showcase with descriptions
- **Contact Information** - Direct links to reach ou

### 4. **Advanced Animations**
- **Scroll-Driven Timelines** - GSAP ScrollTrigger for parallax effects
- **SVG Path Animations** - Animated connection lines between sections
- **Layout Animations** - Framer Motion for smooth state transitions
- **Lenis Smooth Scroll** - Premium scrolling experience
- **Stagger Animations** - Sequential element reveals
- **Reduced Motion Support** - Respects `prefers-reduced-motion`

### 5. **Performance & UX**
- **Optimized GitHub API** - 10-minute sessionStorage caching
- **Lazy Loading** - Components load on demand
- **Code Splitting** - Vite for optimal bundle size
- **Responsive Design** - Tailwind CSS breakpoints
- **SEO Ready** - Semantic HTML, metadata managemen
- **Analytics** - Vercel Analytics integration

---

## 🛠️ Tech Stack

### Frontend
- **React 19** - Latest React with concurrent rendering
- **Vite 8** - Lightning-fast build tool
- **TypeScript** - Type-safe development (via JSDoc)
- **Framer Motion 12** - Animation library
- **GSAP 3** - Advanced scroll animations
- **Tailwind CSS v4** - Utility-first styling
- **Lenis** - Smooth scrolling library

### UI & Components
- **Lucide React** - Beautiful SVG icons
- **React Icons** - Additional icon sets
- **React Console Emulator** - Terminal simulation
- **React GitHub Calendar** - Contribution heatmap
- **React Markdown** - Blog markdown rendering
- **React Syntax Highlighter** - Code block formatting

### Services & APIs
- **GitHub API** - Real-time PR and activity data
- **Gemini API** - AI-powered chatbo
- **Vercel Analytics** - Usage tracking

### Developer Tools
- **ESLint** - Code quality
- **Puppeteer** - Headless browser automation
- **Vite Plugins** - React HMR, Tailwind integration

---

## 📦 Installation & Setup

### Prerequisites
- **Node.js** 20.19.0 or 22.12.0+
- **npm** or **yarn**

### Clone & Install
```bash
# Clone the repository
git clone https://github.com/harshit-tiwari-codebase/macos-dev-portfolio.gi
cd macos-dev-portfolio

# Install dependencies
npm install

# Create .env.local for API keys (optional)
echo "VITE_GITHUB_TOKEN=your_github_token" > .env.local
echo "VITE_GEMINI_API_KEY=your_gemini_key" >> .env.local
```

### Developmen
```bash
# Start dev server on http://localhost:5173
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lin
```

---

## 🚀 Deploymen

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

### Manual Deploymen
```bash
npm run build
# Deploy the `dist/` folder to your hosting provider
```

**Live Demo**: [macos-dev-portfolio.vercel.app](https://macos-dev-portfolio.vercel.app/)

---

## 📁 Project Structure

```
src/
├── app/                      # Main App component & state managemen
│   ├── App.jsx              # Root component with window state
│   └── App.css              # Global styles
│
├── features/                # Feature modules
│   ├── desktop/             # Desktop UI (wallpaper, dock, navbar, etc.)
│   │   ├── Wallpaper.jsx
│   │   ├── Dock.jsx
│   │   ├── ControlCenter.jsx
│   │   ├── Navbar.jsx
│   │   ├── DesktopIcons.jsx
│   │   └── BootScreen.jsx
│   │
│   ├── windows/             # Window components
│   │   ├── ProjectsWindow.jsx
│   │   ├── GitHubWindow.jsx
│   │   ├── MusicWindow.jsx
│   │   ├── Cli.jsx
│   │   ├── Resume.jsx
│   │   ├── SkillsWindow.jsx
│   │   └── [other windows]
│   │
│   └── story/               # Portfolio/Story page
│       ├── StoryPage.jsx    # Main story componen
│       ├── OpenSourceSection.jsx  # GitHub PR ledger
│       ├── ProjectShelf.jsx
│       ├── StoryMotion.jsx  # Animation utilities
│       └── ScrollPathAnimation.jsx
│
├── hooks/                   # Custom React hooks
│   ├── useWindowState.js
│   └── useResponsive.js
│
├── services/                # External service integrations
│   ├── githubService.js    # GitHub API clien
│   ├── geminiService.js    # Gemini AI clien
│   └── spotifyService.js   # (optional) Spotify integration
│
└── index.css               # Tailwind directives
```

---

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#2B3EF2` - Accent and interactive elements
- **Background**: `#EDEFF2` - Light fog color
- **Ink**: `#12161D` - Main tex
- **Slate**: `#5B6573` - Secondary tex
- **Rule**: `rgba(18,22,29,.14)` - Dividers and borders

### Typography
- **Display Font**: Bricolage Grotesque (variable width/weight)
- **Body Font**: Source Serif 4
- **Monospace**: UI Monospace / SFMono

### Responsive Breakpoints
- Mobile: `< 640px`
- Tablet: `640px - 1024px`
- Desktop: `> 1024px`

---

## 🔧 Configuration

### Environment Variables
Create `.env.local` to override defaults:

```env
# GitHub
VITE_GITHUB_USER=harshit-tiwari-codebase
VITE_GITHUB_TOKEN=ghp_xxxxxxxxxxxx

# Gemini AI
VITE_GEMINI_API_KEY=AIzaxxxxxxxxxxxx

# Analytics
VITE_VERCEL_ANALYTICS_ID=xxxxxxxxxxxx
```

### Customization

**Update your information in `src/features/story/StoryPage.jsx`:**
```javascrip
const GITHUB_USER = "your-github-username";
const EMAIL = "harshit20112005@gmail.com";
```

**Modify PR data in `src/features/story/OpenSourceSection.jsx`:**
```javascrip
const INITIAL_PRS = [
  // Add your GitHub PRs here
];
```

---

## 📊 Performance Metrics

### Core Web Vitals (Vercel Deployment)
- **LCP** (Largest Contentful Paint): ~1.8s
- **FID** (First Input Delay): <100ms
- **CLS** (Cumulative Layout Shift): <0.05

### Bundle Size
- Main JS: ~180KB (gzipped)
- CSS: ~45KB (gzipped)
- Total: <230KB initial load

### Optimization Techniques
✅ Code splitting with Vite
✅ Image lazy loading
✅ CSS tree-shaking with Tailwind
✅ GSAP animation frame batching
✅ GitHub API response caching
✅ Responsive image formats

---

## 🤝 Contributing

Found a bug? Have a suggestion? Feel free to open an issue or PR!

```bash
# Clone & create feature branch
git clone ...
git checkout -b feature/amazing-feature

# Make changes, commit, and push
git add .
git commit -m "feat: add amazing feature"
git push origin feature/amazing-feature

# Open a Pull Reques
```

---

## 📝 License

This project is open source and available under the **MIT License**. See `LICENSE` file for details.

---

## 👨‍💻 About the Developer

**Harshit Tiwari**
- 🎓 B.Tech in Computer Science & IT (IPS Academy, Indore)
- 💼 Full-stack developer specializing in MERN & performance optimization
- 🏆 Contributor to open-source projects
- 📧 [harshit20112005@gmail.com](mailto:harshit20112005@gmail.com)
- 🔗 [GitHub](https://github.com/harshit-tiwari-codebase) | [LinkedIn](https://www.linkedin.com/in/harshit-tiwari-48830b3b4/)

---

## 🙏 Acknowledgments

- **Inspiration**: Vercel, Stripe, and design-focused portfolios
- **Libraries**: React, Framer Motion, GSAP, Tailwind CSS
- **Design Reference**: macOS Sonoma design language
- **Tools**: Vite, ESLint, Vercel

---

## 📚 Additional Resources

- [React 19 Documentation](https://react.dev)
- [Framer Motion Guide](https://www.framer.com/motion/)
- [GSAP Docs](https://greensock.com/gsap/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [macOS Design Resources](https://developer.apple.com/design/human-interface-guidelines/)

---

**Made with ❤️ by Harshit Tiwari**
