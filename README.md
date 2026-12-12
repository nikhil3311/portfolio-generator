# ✨ FolioSpark — Portfolio and Resume Builder

> **Create a professional portfolio website and resume or CV without writing code.**

FolioSpark is a browser-based portfolio and resume builder built with **React, TypeScript, and Vite**. Enter your profile, skills, experience, education, projects, certifications, achievements, and social links once to create a portfolio website and a matching resume or CV.

Customize the design, switch between templates, upload images, preview your portfolio, and export a standalone website or print your resume as a PDF.

---

## 🌐 Live Demo

🚀 **[Open FolioSpark](https://foliospark.developwithnikhil.com/)**

---

## 📸 Preview

![FolioSpark desktop homepage preview](preview/foliospark-home.png)

![FolioSpark responsive tablet homepage preview](preview/foliospark-tablet.png)

---

## ✨ Features

* **Portfolio and resume builder:** Enter profile information, skills, projects, experience, education, certifications, achievements, contact details, and social links.
* **Live preview:** Review desktop, tablet, and mobile layouts while editing.
* **Eight templates:** Minimal, Modern, Creative, Professional, Developer, Editorial, Centered, and Classic.
* **Design controls:** Customize colors, typography, theme, and visible portfolio sections.
* **Image uploads:** Add profile and project images in supported formats.
* **Local autosave:** Keep content and settings in browser storage without an account or app backend.
* **Export and backup:** Download a standalone HTML portfolio, print the portfolio or a separate resume as PDF, and import or export JSON backups.
* **Editing history:** Undo and redo changes.
* **Responsive builder:** Use the editor and preview on desktop and mobile devices.

## Hosting and browser integrations

The homepage includes readable HTML, canonical metadata and structured data, and publishes a sitemap, `robots.txt`, `llms.txt` and a Markdown overview. The interactive builder requires JavaScript. Compatible browsers may expose a WebMCP tool for selecting a template; WebMCP is experimental and may require a browser flag or origin trial.

The included `public/.htaccess` configures Markdown content negotiation and `Link` headers for Apache-compatible hosts with rewrite, headers and MIME modules enabled. Deploy the hidden file along with the built files and verify the response headers on the actual host. Other hosting platforms require equivalent server configuration. No MCP server card is published because this static application does not provide an MCP server.

For resume PDFs, select **Resume / CV PDF** and choose **Save as PDF** in the browser print dialog. Disable browser print headers and footers for a clean resume. Enable background graphics when printing a dark theme so its colors appear correctly.

---

## 🛠️ Built With

### Frontend

* **React**
* **TypeScript**
* **Vite**
* **CSS**
* **HTML5**

### Development Tools

* **Oxlint**

---

## 📂 Project Structure

```text
portfolio-generator/
│
├── public/
│   ├── .htaccess
│   ├── .well-known/
│   ├── about.html
│   ├── contact.html
│   ├── cookies.html
│   ├── favicon.svg
│   ├── home.md
│   ├── legal.css
│   ├── privacy.html
│   ├── terms.html
│   ├── llms.txt
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   ├── site.ts
│   ├── types.ts
│   └── ui.tsx
├── preview/
│   ├── foliospark-home.png
│   └── foliospark-tablet.png
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run FolioSpark locally.

### Prerequisites

Make sure you have installed:

* [Node.js](https://nodejs.org/)
* npm

You can check your installed versions with:

```bash
node -v
npm -v
```

### Installation

Clone the repository:

```bash
git clone https://github.com/nikhil3311/portfolio-generator.git
```

Navigate into the project:

```bash
cd portfolio-generator
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local development URL shown in your terminal.

---

## 📜 Available Scripts

### Start Development Server

```bash
npm run dev
```

Runs the application in development mode using Vite.

### Build for Production

```bash
npm run build
```

Creates an optimized production build.

### Preview Production Build

```bash
npm run preview
```

Serves the production build locally for testing.

### Lint the Project

```bash
npm run lint
```

Runs Oxlint to check the project for code-quality issues.

---

## 🧩 How It Works

FolioSpark follows a simple workflow:

```text
Enter Your Information
        ↓
Customize Your Portfolio
        ↓
Choose a Template
        ↓
Preview Changes Live
        ↓
Export Your Portfolio
```

### 1. Add Your Information

Enter your:

* Personal information
* Professional title
* Short introduction
* Skills
* Work experience
* Education
* Projects
* Certifications
* Resume
* Social links
* Achievements

### 2. Customize Your Design

Choose from multiple portfolio templates and customize:

* Theme
* Primary color
* Accent color
* Typography

### 3. Preview

Use the live preview to see how your portfolio looks before exporting it.

### 4. Export

Take your portfolio with you by exporting:

* HTML
* PDF
* JSON portfolio data

---

## 💾 Data & Privacy

FolioSpark stores portfolio content and design settings in **your browser's local storage**. The app does not require an account or send this content to a FolioSpark backend. Your browser may still contact Google Fonts to load typefaces, and exported portfolios can contain links and images you add.

Your saved work is tied to that browser and device. Clearing site data removes it, so export a JSON backup before changing devices or clearing browser storage.

---

## 🎨 Available Templates

FolioSpark currently includes:

| Template         | Description                        |
| ---------------- | ---------------------------------- |
| **Minimal**      | Clean and focused presentation     |
| **Modern**       | Contemporary portfolio layout      |
| **Creative**     | Expressive visual presentation     |
| **Professional** | Traditional professional portfolio |
| **Developer**    | Developer-focused presentation     |
| **Editorial**    | Serif headlines and a portrait-first layout |
| **Centered**     | Centered introduction and portrait |
| **Classic**      | Traditional typography and framed portrait |

---

## 📦 Export Your Portfolio

### HTML

Download a standalone HTML version of your portfolio that can be hosted independently.

```text
your-name.html
```

### PDF

Choose **Save as PDF** to print the portfolio, or **Resume / CV PDF** to print a separate resume layout. In the print dialog, select **Save as PDF**. Disable browser headers and footers for a cleaner document; enable background graphics if you use a dark theme.

### JSON

Export your portfolio information and design settings as structured JSON, or import a backup to restore them:

```text
portfolio-data.json
```

Keep a backup before clearing browser storage or moving to another device.

---

## 🖼️ Supported Images

FolioSpark supports:

* JPG
* JPEG
* PNG
* WebP

You can use images for:

* Profile pictures
* Project previews

---

## 💬 Feedback

For questions, bug reports, or suggestions, contact the developer using the details below.

---

## 📄 License

Copyright © 2026 Nikhil Patil. All rights reserved.

You may use this code for personal, educational, and other non-commercial purposes only, subject to the terms in [LICENSE](LICENSE). Commercial use and redistribution require prior written permission from the copyright holder.

---

## 👨‍💻 Developer

**FolioSpark was designed and developed by Nikhil Patil.**

* 🌐 Portfolio: [developwithnikhil.com](https://developwithnikhil.com)
* 💻 GitHub: [@nikhil3311](https://github.com/nikhil3311)
* ✉️ Email: [nikhil3311n@gmail.com](mailto:nikhil3311n@gmail.com)

---

## ⭐ Support

If you find FolioSpark useful, consider giving the repository a ⭐ on GitHub.

It helps support the project and encourages further development!

---

### Built with ❤️ by Nikhil Patil
