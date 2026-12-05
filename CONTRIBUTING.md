# Contributing Guide 🤝

Thank you for your interest in contributing to this project! This guide will help you get started.

## How to Contribute

### 1. **Report Bugs**
If you find a bug, please open an issue with:
- Clear description of what happened
- Steps to reproduce
- Expected behavior
- Your environment (browser, OS, etc.)

### 2. **Suggest Features**
Have an idea? Open an issue with:
- Clear description of the feature
- Use case and benefits
- Mockups or examples (if applicable)

### 3. **Submit Code**
- Fork the repository
- Create a feature branch: `git checkout -b feature/your-feature`
- Make changes and test locally
- Commit with clear messages: `git commit -m "feat: add amazing feature"`
- Push to your fork: `git push origin feature/your-feature`
- Open a Pull Request with detailed description

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/macos-dev-portfolio.gi
cd macos-dev-portfolio

# Install dependencies
npm install

# Start dev server
npm run dev

# In another terminal, lint your code
npm run lin

# Build for production
npm run build
```

## Code Standards

- Use **ESLint** for consistency: `npm run lint`
- Format with 2-space indentation
- Use meaningful variable names
- Add comments for complex logic
- Keep components focused and reusable

## Commit Message Forma

```
type(scope): subjec

body

footer
```

**Types**: feat, fix, docs, style, refactor, perf, test, chore
**Example**: `feat(OpenSourceSection): add smooth scroll animations`

## Testing Before Submission

- [ ] Code passes linting
- [ ] No console errors/warnings
- [ ] Tested on Chrome, Firefox, Safari
- [ ] Mobile responsive check
- [ ] Accessibility check (keyboard navigation)

## Questions?

- Open an issue for discussion
- Check existing issues for similar topics
- Review pull requests for examples

---

**Thank you for contributing! 🚀**
