import JSZip from "jszip";
import { saveAs } from "file-saver";

interface ExportOptions {
  projectName?: string;
  includePackageJson?: boolean;
}

// Default package.json for exported projects
const createPackageJson = (projectName: string) => `{
  "name": "${projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-')}",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "lucide-react": "^0.462.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.18",
    "postcss": "^8.4.35",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.2.2",
    "vite": "^5.1.6"
  }
}`;

const VITE_CONFIG = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`;

const TSCONFIG = `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}`;

const TAILWIND_CONFIG = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;

const POSTCSS_CONFIG = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

const INDEX_HTML = (projectName: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

const MAIN_TSX = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;

export async function exportProjectAsZip(
  files: Record<string, string>,
  options: ExportOptions = {}
): Promise<void> {
  const { projectName = "my-app", includePackageJson = true } = options;
  
  const zip = new JSZip();

  // Add project config files
  if (includePackageJson) {
    zip.file("package.json", createPackageJson(projectName));
    zip.file("vite.config.ts", VITE_CONFIG);
    zip.file("tsconfig.json", TSCONFIG);
    zip.file("tailwind.config.js", TAILWIND_CONFIG);
    zip.file("postcss.config.js", POSTCSS_CONFIG);
    zip.file("index.html", INDEX_HTML(projectName));
  }

  // Add main.tsx if not in files
  if (!files["/main.tsx"] && !files["main.tsx"] && !files["/src/main.tsx"]) {
    zip.file("src/main.tsx", MAIN_TSX);
  }

  // Add all generated files
  for (const [path, content] of Object.entries(files)) {
    // Normalize path - remove leading slash and add src/ if needed
    let normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    
    // Add src/ prefix if not present for component files
    if (!normalizedPath.startsWith("src/") && 
        !normalizedPath.includes("node_modules") &&
        (normalizedPath.endsWith(".tsx") || 
         normalizedPath.endsWith(".ts") || 
         normalizedPath.endsWith(".css") ||
         normalizedPath.endsWith(".jsx") ||
         normalizedPath.endsWith(".js"))) {
      normalizedPath = `src/${normalizedPath}`;
    }
    
    zip.file(normalizedPath, content);
  }

  // Add README
  zip.file("README.md", `# ${projectName}

This project was generated with NovaAI.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Building for Production

\`\`\`bash
npm run build
\`\`\`
`);

  // Generate and download
  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, `${projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-')}.zip`);
}
