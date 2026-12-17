import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE_URL = "https://jolio.jsonlee12138.com";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, "..");
const registryRoot = path.join(packageRoot, "registry", "default");
const outputFile = path.join(packageRoot, "registry.json");
const sitemapFile = path.join(packageRoot, "public", "sitemap.xml");

const SCAN_DIRS = [
  { dir: "lib", type: "registry:lib" },
  { dir: "hooks", type: "registry:hook" },
  { dir: "ui", type: "registry:ui", category: "ui" },
  { dir: "ai", type: "registry:component", category: "ai", targetPrefix: "@components/ai" },
  { dir: "cms", type: "registry:component", category: "cms", targetPrefix: "@components/cms" },
  { dir: "blocks", type: "registry:block", category: "blocks" },
];

const THEME_ITEM = {
  name: "theme",
  type: "registry:style",
  title: "Jolio Theme",
  description:
    "Optional Tailwind v4 theme tokens (theme.css) and base styles (globals.css) for Jolio.",
  dependencies: ["tw-animate-css"],
  files: [
    {
      path: "registry/default/styles/theme.css",
      type: "registry:style",
      target: "styles/theme.css",
    },
    {
      path: "registry/default/styles/globals.css",
      type: "registry:style",
      target: "styles/globals.css",
    },
  ],
};

const KNOWN_DESCRIPTIONS = {
  utils: "Tailwind CSS class name merge utility.",
  button:
    "Accessible button component built on @base-ui/react/button and class-variance-authority.",
};

const ACRONYMS = new Set(["ai", "cms", "kbd", "otp", "ui"]);

const EXCLUDED_EXTERNAL_PACKAGES = new Set(["react", "react-dom"]);

/** @type {Array<[string, string]>} */
const ANIMATE_UI_PRIMITIVE_MAP = [
  ["@animate-ui/react/primitives/base-ui", "@base-ui/react"],
  ["@animate-ui/react/primitives/input-otp", "input-otp"],
  ["@animate-ui/react/primitives/carousel", "embla-carousel-react"],
  ["@animate-ui/react/primitives/radix-ui", "radix-ui"],
  ["@animate-ui/react/primitives/questionnaire", "@shadcn/react"],
  ["@animate-ui/react/primitives/react-aria", "react-aria-components"],
];

/**
 * Deterministic ASCII/code-point comparator for cross-platform sorting.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compareStrings(a, b) {
  if (a < b) return -1;

  if (a > b) return 1;

  return 0;
}

/**
 * Convert a kebab-case item name to a human-readable title.
 * @param {string} name
 * @returns {string}
 */
function formatTitle(name) {
  return name
    .split(/[-/]/)
    .filter(Boolean)
    .map((segment) => {
      const lower = segment.toLowerCase();

      if (ACRONYMS.has(lower)) {
        return lower.toUpperCase();
      }

      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/**
 * Strip single-line and multi-line comments while preserving string literals.
 * @param {string} source
 * @returns {string}
 */
function stripComments(source) {
  let out = "";
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // String or template literal: copy verbatim, handling escapes.
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      out += ch;
      i += 1;

      while (i < len) {
        const cur = source[i];
        out += cur;

        if (cur === "\\") {
          if (i + 1 < len) {
            out += source[i + 1];
            i += 2;
            continue;
          }
        }

        if (cur === quote) {
          i += 1;
          break;
        }

        i += 1;
      }

      continue;
    }

    // Single-line comment
    if (ch === "/" && next === "/") {
      i += 2;

      while (i < len && source[i] !== "\n") {
        i += 1;
      }

      continue;
    }

    // Multi-line comment
    if (ch === "/" && next === "*") {
      i += 2;

      while (i < len && !(source[i] === "*" && source[i + 1] === "/")) {
        if (source[i] === "\n") {
          out += "\n";
        }

        i += 1;
      }

      i += 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Extract all module specifiers from import/export statements and static dynamic imports.
 * @param {string} source
 * @returns {string[]}
 */
function extractSpecifiers(source) {
  const cleaned = stripComments(source);
  const specifiers = new Set();

  // Side-effect imports: import "pkg";
  const sideEffectRe = /(?:^|[;\n])\s*import\s+["']([^"']+)["']/g;

  for (const match of cleaned.matchAll(sideEffectRe)) {
    if (match[1]) {
      specifiers.add(match[1]);
    }
  }

  // Static imports & re-exports with `from`: import ... from "pkg" / export ... from "pkg"
  const fromRe =
    /(?:^|[;\n])\s*(?:import|export)\s+(?:type\s+)?(?:[^;"']*?\s+from\s+)["']([^"']+)["']/g;

  for (const match of cleaned.matchAll(fromRe)) {
    if (match[1]) {
      specifiers.add(match[1]);
    }
  }

  // Static dynamic imports: import("pkg")
  const dynamicRe = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;

  for (const match of cleaned.matchAll(dynamicRe)) {
    if (match[1]) {
      specifiers.add(match[1]);
    }
  }

  return [...specifiers];
}

/**
 * Normalize an external npm specifier to its package name.
 * @param {string} specifier
 * @returns {string}
 */
function resolveExternalPackage(specifier) {
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");

    if (parts.length < 2) {
      throw new Error(`Invalid scoped package specifier: "${specifier}"`);
    }

    return `${parts[0]}/${parts[1]}`;
  }

  const [pkg] = specifier.split("/");

  return pkg;
}

function isRegistryCompanionCssFile(fileName) {
  return fileName.endsWith(".module.css") || fileName.endsWith(".module.css.d.ts");
}

function isRegistryTsFile(fileName) {
  return (
    /\.(ts|tsx)$/.test(fileName) &&
    !fileName.endsWith(".d.ts") &&
    !/\.(test|spec|stories)\.(ts|tsx)$/.test(fileName)
  );
}

/**
 * Recursively collect `.ts`, `.tsx`, and companion `.module.css` / `.module.css.d.ts` files.
 * @param {string} dirPath
 * @returns {string[]}
 */
function collectSourceFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  /** @type {string[]} */
  const results = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => compareStrings(a.name, b.name));

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    if (!isRegistryTsFile(entry.name) && !isRegistryCompanionCssFile(entry.name)) {
      continue;
    }

    results.push(fullPath);
  }

  return results;
}

/**
 * Resolve a relative import path to an existing file on disk if possible.
 * @param {string} fromFile
 * @param {string} specifier
 * @returns {string | null}
 */
function resolveRelativeFile(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  return null;
}

/**
 * Parse a local `@/...` alias into its target registry item name.
 * @param {string} specifier
 * @returns {string | null}
 */
function parseLocalAlias(specifier) {
  const prefixes = [
    "@/lib/",
    "@/hooks/",
    "@/components/ui/",
    "@/components/ai/",
    "@/components/cms/",
    "@/components/blocks/",
  ];

  for (const prefix of prefixes) {
    if (specifier.startsWith(prefix)) {
      const rest = specifier.slice(prefix.length).replace(/\.(ts|tsx)$/, "");

      return rest.split("/")[0] ?? null;
    }
  }

  return null;
}

function isStringValue(val) {
  return String(val) === val;
}

function isObjectRecord(val) {
  return Object.prototype.toString.call(val) === "[object Object]";
}

function formatJson(value, indent = 0, trailingComma = false) {
  const pad = "  ".repeat(indent);

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "[]";
    }

    if (value.every(isStringValue)) {
      const inline = `[${value.map((item) => JSON.stringify(item)).join(", ")}]`;

      return inline;
    }

    const lines = value.map(
      (item, index) =>
        `${"  ".repeat(indent + 1)}${formatJson(item, indent + 1, index < value.length - 1)}${index < value.length - 1 ? "," : ""}`,
    );

    return `[\n${lines.join("\n")}\n${pad}]`;
  }

  if (isObjectRecord(value)) {
    const entries = Object.entries(value);

    if (entries.length === 0) {
      return "{}";
    }

    const lines = entries.map(([key, val], index) => {
      const comma = index < entries.length - 1 ? "," : "";
      const keyPrefix = `${"  ".repeat(indent + 1)}${JSON.stringify(key)}: `;

      if (Array.isArray(val) && val.every(isStringValue) && val.length > 0) {
        const inline = `[${val.map((item) => JSON.stringify(item)).join(", ")}]`;
        const fullLine = `${keyPrefix}${inline}${comma}`;

        if (fullLine.length <= 100) {
          return fullLine;
        }

        const multiLines = val.map(
          (item, i) =>
            `${"  ".repeat(indent + 2)}${JSON.stringify(item)}${i < val.length - 1 ? "," : ""}`,
        );

        return `${keyPrefix}[\n${multiLines.join("\n")}\n${"  ".repeat(indent + 1)}]${comma}`;
      }

      return `${keyPrefix}${formatJson(val, indent + 1, index < entries.length - 1)}${comma}`;
    });

    return `{\n${lines.join("\n")}\n${pad}}`;
  }

  void trailingComma;

  return JSON.stringify(value);
}

/**
 * Escape XML special characters for sitemap entries.
 * @param {string} value
 * @returns {string}
 */
function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const STORY_DIRS = new Set(["ui", "ai", "cms"]);

/**
 * Generate public/sitemap.xml for Storybook docs and registry endpoints.
 * @param {Array<{ name: string; dir: string }>} discovered
 */
function writeSitemap(discovered) {
  const storyUrls = discovered
    .filter((entry) => STORY_DIRS.has(entry.dir))
    .map((entry) => `${SITE_URL}/?path=/docs/${entry.dir}-${entry.name.replaceAll("-", "")}--docs`)
    .sort(compareStrings);

  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/?path=/docs/introduction--docs`,
    `${SITE_URL}/?path=/docs/installation--docs`,
    `${SITE_URL}/r/registry.json`,
    ...storyUrls,
  ];

  const entries = urls
    .map((url, index) => {
      const priority = index === 0 ? "1.0" : index <= 3 ? "0.9" : "0.8";

      return `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  fs.mkdirSync(path.dirname(sitemapFile), { recursive: true });
  fs.writeFileSync(sitemapFile, xml, "utf8");
  console.log(`Synced ${urls.length} URLs to ${path.relative(packageRoot, sitemapFile)}.`);
}

/**
 * Discover single-file and directory-based registry items under a group directory.
 * @param {string} baseDir
 * @returns {Array<{ name: string; isDirectory: boolean; dirPath: string | null; files: Array<{ fullPath: string; relWithinDir: string; relPath: string }> }>}
 */
function discoverEntries(baseDir) {
  if (!fs.existsSync(baseDir)) {
    return [];
  }

  /** @type {Array<{ name: string; isDirectory: boolean; dirPath: string | null; files: Array<{ fullPath: string; relWithinDir: string; relPath: string }> }>} */
  const items = [];
  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  entries.sort((a, b) => compareStrings(a.name, b.name));

  const toFileMeta = (fullPath) => ({
    fullPath,
    relWithinDir: path.relative(baseDir, fullPath).split(path.sep).join("/"),
    relPath: path.relative(packageRoot, fullPath).split(path.sep).join("/"),
  });

  for (const entry of entries) {
    const fullPath = path.join(baseDir, entry.name);

    if (entry.isDirectory()) {
      const nestedFiles = collectSourceFiles(fullPath);

      if (nestedFiles.length === 0) {
        continue;
      }

      const mappedFiles = nestedFiles
        .map(toFileMeta)
        .sort((a, b) => compareStrings(a.relWithinDir, b.relWithinDir));

      items.push({
        name: entry.name,
        isDirectory: true,
        dirPath: fullPath,
        files: mappedFiles,
      });
      continue;
    }

    if (entry.isFile() && isRegistryTsFile(entry.name)) {
      const stem = entry.name.replace(/\.(ts|tsx)$/, "");

      const companionCandidates = [
        fullPath,
        path.join(baseDir, `${stem}.module.css`),
        path.join(baseDir, `${stem}.module.css.d.ts`),
      ].filter((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());

      const mappedFiles = companionCandidates
        .map(toFileMeta)
        .sort((a, b) => compareStrings(a.relWithinDir, b.relWithinDir));

      items.push({
        name: stem,
        isDirectory: false,
        dirPath: null,
        files: mappedFiles,
      });
    }
  }

  return items;
}

function buildRegistry() {
  for (const themeFile of THEME_ITEM.files) {
    const themeFilePath = path.join(packageRoot, themeFile.path);

    if (!fs.existsSync(themeFilePath)) {
      throw new Error(`Missing required theme stylesheet: ${themeFile.path}`);
    }
  }

  /** @type {Array<{ name: string; dir: string; type: string; category?: string; targetPrefix?: string; isDirectory: boolean; dirPath: string | null; files: Array<{ fullPath: string; relWithinDir: string; relPath: string }> }>} */
  const discovered = [];
  /** @type {Map<string, { name: string; dir: string; type: string; category?: string; targetPrefix?: string; isDirectory: boolean; dirPath: string | null; files: Array<{ fullPath: string; relWithinDir: string; relPath: string }> }>} */
  const itemByName = new Map();
  /** @type {Map<string, string>} */
  const ownerByFilePath = new Map();

  for (const { dir, type, category, targetPrefix } of SCAN_DIRS) {
    const baseDir = path.join(registryRoot, dir);
    const entries = discoverEntries(baseDir);

    for (const rawEntry of entries) {
      if (itemByName.has(rawEntry.name)) {
        const existing = itemByName.get(rawEntry.name);
        throw new Error(
          `Duplicate registry item name "${rawEntry.name}" found at "${rawEntry.files[0]?.relPath}" and "${existing?.files[0]?.relPath}"`,
        );
      }

      const entry = {
        ...rawEntry,
        dir,
        type,
        category,
        targetPrefix,
      };

      discovered.push(entry);
      itemByName.set(entry.name, entry);

      for (const f of entry.files) {
        ownerByFilePath.set(f.fullPath, entry.name);
      }
    }
  }

  const generatedItems = discovered.map((entry) => {
    const dependencies = new Set();
    const registryDependencies = new Set();

    for (const fileMeta of entry.files) {
      if (!isRegistryTsFile(path.basename(fileMeta.relPath))) {
        continue;
      }

      const source = fs.readFileSync(fileMeta.fullPath, "utf8");
      const specifiers = extractSpecifiers(source);

      for (const specifier of specifiers) {
        if (specifier.startsWith("node:")) {
          continue;
        }

        if (specifier.startsWith(".")) {
          const resolved = resolveRelativeFile(fileMeta.fullPath, specifier);

          if (!resolved) {
            throw new Error(
              `Unresolved relative import "${specifier}" in "${fileMeta.relPath}". Use "@/..." registry aliases for local items.`,
            );
          }

          if (
            entry.isDirectory &&
            entry.dirPath &&
            resolved.startsWith(`${entry.dirPath}${path.sep}`)
          ) {
            continue;
          }

          const relToRegistry = path.relative(registryRoot, resolved).split(path.sep).join("/");
          const targetDir = relToRegistry.split("/")[0];

          if (targetDir !== entry.dir) {
            throw new Error(
              `Cross-directory relative import "${specifier}" in "${fileMeta.relPath}" crosses into "${targetDir}". Use "@/..." alias instead.`,
            );
          }

          const siblingOwner = ownerByFilePath.get(resolved);

          if (siblingOwner && siblingOwner !== entry.name) {
            throw new Error(
              `Relative import "${specifier}" in "${fileMeta.relPath}" targets registry item "${siblingOwner}". Use "@/..." alias instead.`,
            );
          }

          continue;
        }

        if (specifier.startsWith("@/")) {
          const targetName = parseLocalAlias(specifier);

          if (!targetName || !itemByName.has(targetName)) {
            throw new Error(
              `Unresolved local registry alias "${specifier}" in "${fileMeta.relPath}" (no matching item in registry/default/{lib,hooks,ui,ai,cms,blocks}).`,
            );
          }

          if (targetName !== entry.name) {
            registryDependencies.add(`@jolio/${targetName}`);
          }

          continue;
        }

        if (specifier === "@animate-ui/react" || specifier.startsWith("@animate-ui/react/")) {
          dependencies.add("@animate-ui/react");
          dependencies.add("motion");

          for (const [prefix, underlyingPkg] of ANIMATE_UI_PRIMITIVE_MAP) {
            if (specifier === prefix || specifier.startsWith(`${prefix}/`)) {
              dependencies.add(underlyingPkg);
            }
          }

          continue;
        }

        const pkgName = resolveExternalPackage(specifier);

        if (EXCLUDED_EXTERNAL_PACKAGES.has(pkgName)) {
          continue;
        }

        dependencies.add(pkgName);
      }
    }

    /** @type {{ name: string; type: string; title: string; description?: string; categories?: string[]; dependencies?: string[]; registryDependencies?: string[]; files: Array<{ path: string; type: string; target?: string }> }} */
    const item = {
      name: entry.name,
      type: entry.type,
      title: formatTitle(entry.name),
    };

    if (KNOWN_DESCRIPTIONS[entry.name]) {
      item.description = KNOWN_DESCRIPTIONS[entry.name];
    }

    if (entry.category) {
      item.categories = [entry.category];
    }

    if (dependencies.size > 0) {
      item.dependencies = [...dependencies].sort(compareStrings);
    }

    if (registryDependencies.size > 0) {
      item.registryDependencies = [...registryDependencies].sort(compareStrings);
    }

    item.files = entry.files.map((fileMeta) => {
      const fileEntry = {
        path: fileMeta.relPath,
        type: entry.type,
      };

      if (entry.targetPrefix) {
        fileEntry.target = `${entry.targetPrefix}/${fileMeta.relWithinDir}`;
      }

      return fileEntry;
    });

    return item;
  });

  const utilsItem = generatedItems.find((item) => item.name === "utils");

  const restItems = generatedItems
    .filter((item) => item.name !== "utils")
    .sort((a, b) => compareStrings(a.name, b.name));

  const items = [];

  if (utilsItem) {
    items.push(utilsItem);
  }

  items.push(THEME_ITEM);
  items.push(...restItems);

  const manifest = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "jolio",
    homepage: SITE_URL,
    items,
  };

  fs.writeFileSync(outputFile, `${formatJson(manifest)}\n`, "utf8");
  console.log(
    `Synced ${items.length} registry items to ${path.relative(packageRoot, outputFile)}.`,
  );

  writeSitemap(discovered);
}

buildRegistry();
