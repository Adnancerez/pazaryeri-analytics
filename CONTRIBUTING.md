# Contributing to PazarYeri Analytics

Thank you for your interest in contributing to **PazarYeri Analytics**!

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/pazaryeri-analytics.git
   cd pazaryeri-analytics
   ```

2. Load unpacked extension in Google Chrome:
   - Navigate to `chrome://extensions/`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked** and select this directory.

3. Run automated tests (Zero dependencies, Node.js native test runner):
   ```bash
   npm test
   ```

## Pull Request Guidelines

1. Ensure all tests pass before submitting (`npm test`).
2. Add new unit tests for any new scraper, helper, or calculation logic.
3. Follow the repository governance rules defined in `GEMINI.md`.
4. Never hardcode API keys, secrets, or personal data.
