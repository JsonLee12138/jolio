#!/usr/bin/env node

/**
 * gate-check.js — Zero-token polyglot, Git-fingerprint-deduped Software 1.0 gate.
 * Self-contained Node.js built-ins only so target projects can run `node scripts/gate-check.js`
 * identically on macOS, Linux, and Windows without Bash/WSL dependencies.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

process.env.CI = 'true';
process.env.GIT_PAGER = 'cat';

let fastMode = false;
let forceMode = false;
for (const arg of process.argv.slice(2)) {
  if (arg === '--fast') fastMode = true;
  else if (arg === '--force') forceMode = true;
  else {
    process.stderr.write(`Unknown option: ${arg}\n`);
    process.exit(1);
  }
}

const isWin = process.platform === 'win32';
const sha256 = (s) => crypto.createHash('sha256').update(String(s || '')).digest('hex');

function getWorkspaceRoot() {
  let ws = process.cwd();
  try {
    ws = fs.realpathSync(ws);
  } catch {}
  if (ws.startsWith('\\\\?\\')) ws = ws.slice(4);
  return ws;
}

function normalizeForHash(p) {
  let norm = String(p || '').replace(/\\/g, '/');
  if (norm.length > 1 && !/^[A-Za-z]:\/$/.test(norm)) {
    norm = norm.replace(/\/+$/, '');
  }
  if (isWin || /^[A-Za-z]:\//.test(norm)) {
    norm = norm.toLowerCase();
  }
  return norm;
}

function getStateDir() {
  return (
    process.env.AGY_HARNESS_STATE_DIR ||
    process.env.PLUGIN_DATA ||
    path.join(os.tmpdir(), 'agy-harness-approvals')
  );
}

function isHarnessInternal(rel) {
  const r = String(rel || '').replace(/\\/g, '/').replace(/^(?:\.\/)+/, '').toLowerCase();
  return r === '.artifacts' || r.startsWith('.artifacts/') || r === '.agents' || r.startsWith('.agents/');
}

function isLockfileOrArtifact(rel) {
  const r = String(rel || '').replace(/\\/g, '/').replace(/^(?:\.\/)+/, '');
  return (
    isHarnessInternal(r) ||
    /(?:^|\/)(?:package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|Cargo\.lock|poetry\.lock|uv\.lock|Pipfile\.lock|go\.sum|pubspec\.lock|Gemfile\.lock|composer\.lock)$/i.test(
      r
    ) ||
    /\.lock$/i.test(r)
  );
}

function computeFingerprintInfo(wsRoot) {
  const stateDir = getStateDir();
  const wsHash = sha256(normalizeForHash(wsRoot)).slice(0, 24);
  const fpPath = path.join(stateDir, `gate-fp-${wsHash}.json`);

  let fp = '';
  try {
    const headOid = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {
      cwd: wsRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (headOid) {
      const statusOut = execFileSync('git', ['--no-pager', 'status', '--porcelain=v1', '-uall'], {
        cwd: wsRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      const lines = statusOut
        .split(/\r?\n/)
        .map((l) => l.replace(/\r$/, ''))
        .filter(Boolean)
        .filter((line) => {
          let rp = line.slice(3).trim();
          if (rp.includes(' -> ')) rp = rp.split(' -> ').pop().trim();
          rp = rp.replace(/^"+|"+$/g, '');
          return !isHarnessInternal(rp);
        })
        .sort();

      const parts = [`HEAD:${headOid}`];
      for (const line of lines) {
        let rp = line.slice(3).trim();
        if (rp.includes(' -> ')) rp = rp.split(' -> ').pop().trim();
        rp = rp.replace(/^"+|"+$/g, '');
        const abs = path.join(wsRoot, rp);
        let fileHash = 'MISSING';
        try {
          if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
            fileHash = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
          }
        } catch {}
        parts.push(`${line}::${fileHash}`);
      }
      fp = sha256(parts.join('\n'));
    }
  } catch {}

  let matched = false;
  if (fp && fs.existsSync(fpPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(fpPath, 'utf8'));
      if (prev && prev.mode === 'full' && prev.fingerprint === fp) matched = true;
    } catch {}
  }
  return { fp, fpPath, matched };
}

function hasBinary(cmd) {
  const exts = isWin ? ['.exe', '.cmd', '.bat', ''] : [''];
  const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  for (const dir of dirs) {
    for (const ext of exts) {
      const full = path.join(dir, cmd.endsWith(ext) ? cmd : cmd + ext);
      try {
        fs.accessSync(full, isWin ? fs.constants.F_OK : fs.constants.X_OK);
        if (fs.statSync(full).isFile()) return true;
      } catch {}
    }
  }
  return false;
}

function runTool(cmd, args, wsRoot) {
  const res = spawnSync(cmd, args, {
    cwd: wsRoot,
    env: { ...process.env, CI: 'true', GIT_PAGER: 'cat' },
    stdio: ['ignore', 'inherit', 'inherit'],
    shell: isWin,
  });
  if (res.error) {
    process.stderr.write(`Failed to execute ${cmd}: ${res.error.message}\n`);
    process.exit(1);
  }
  if ((res.status ?? 1) !== 0) {
    process.exit(res.status ?? 1);
  }
}

function gitText(args, wsRoot) {
  try {
    return execFileSync('git', args, {
      cwd: wsRoot,
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return '';
  }
}

function hasGitHead(wsRoot) {
  try {
    execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {
      cwd: wsRoot,
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    return true;
  } catch {
    return false;
  }
}

function readPackageScripts(wsRoot) {
  const pkgPath = path.join(wsRoot, 'package.json');
  if (!fs.existsSync(pkgPath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    return parsed && parsed.scripts && typeof parsed.scripts === 'object' ? parsed.scripts : {};
  } catch {
    return {};
  }
}

function detectJsRunner(wsRoot) {
  if (fs.existsSync(path.join(wsRoot, 'pnpm-lock.yaml')) && hasBinary('pnpm')) return 'pnpm';
  if ((fs.existsSync(path.join(wsRoot, 'bun.lock')) || fs.existsSync(path.join(wsRoot, 'bun.lockb'))) && hasBinary('bun')) {
    return 'bun';
  }
  if (fs.existsSync(path.join(wsRoot, 'yarn.lock')) && hasBinary('yarn')) return 'yarn';
  if (hasBinary('npm')) return 'npm';
  return '';
}

function runPkgScript(runner, scriptName, wsRoot) {
  if (runner === 'pnpm') runTool('pnpm', ['run', scriptName], wsRoot);
  else if (runner === 'bun') runTool('bun', ['run', scriptName], wsRoot);
  else if (runner === 'yarn') runTool('yarn', [scriptName], wsRoot);
  else if (runner === 'npm') runTool('npm', ['run', scriptName, '--if-present'], wsRoot);
}

const wsRoot = getWorkspaceRoot();
const initialFp = computeFingerprintInfo(wsRoot);

if (!fastMode && !forceMode && initialFp.matched) {
  process.stdout.write('[Gate Dedup] Working tree unchanged since last passing gate check.\n');
  process.stdout.write('ALL SOFTWARE 1.0 GATES PASSED.\n');
  process.exit(0);
}

// ── Gate 1: Diff Size Guideline ───────────────────────────────────────────────
process.stdout.write('[Gate 1/4] Checking diff size guideline...\n');
const gitHeadExists = hasGitHead(wsRoot);
const numstatArgs = gitHeadExists
  ? ['--no-pager', 'diff', '--numstat', 'HEAD', '--', '.', ':!*.lock', ':!*-lock.*', ':!go.sum', ':!.artifacts/*']
  : ['--no-pager', 'diff', '--cached', '--numstat', '--', '.', ':!*.lock', ':!*-lock.*', ':!go.sum', ':!.artifacts/*'];
const numstatOut = gitText(numstatArgs, wsRoot);
let changedLines = 0;
for (const line of numstatOut.split(/\r?\n/)) {
  if (!line.trim()) continue;
  const parts = line.split('\t');
  const add = parseInt(parts[0], 10);
  const del = parseInt(parts[1], 10);
  if (Number.isFinite(add)) changedLines += add;
  if (Number.isFinite(del)) changedLines += del;
}
if (changedLines > 400) {
  process.stdout.write(`WARN: Diff exceeds 400 lines (${changedLines}). Verify slice granularity.\n`);
}

// ── Gate 2: Typecheck & Lint ──────────────────────────────────────────────────
process.stdout.write('[Gate 2/4] Typecheck & Lint...\n');
const pkgScripts = readPackageScripts(wsRoot);
const jsRunner = pkgScripts ? detectJsRunner(wsRoot) : '';

if (pkgScripts && jsRunner) {
  if (pkgScripts.typecheck) runPkgScript(jsRunner, 'typecheck', wsRoot);
  if (pkgScripts.lint) runPkgScript(jsRunner, 'lint', wsRoot);
}
if (fs.existsSync(path.join(wsRoot, 'Cargo.toml')) && hasBinary('cargo')) {
  runTool('cargo', ['check', '--quiet'], wsRoot);
}
if (fs.existsSync(path.join(wsRoot, 'go.mod')) && hasBinary('go')) {
  runTool('go', ['vet', './...'], wsRoot);
}
if ((fs.existsSync(path.join(wsRoot, 'pyproject.toml')) || fs.existsSync(path.join(wsRoot, 'ruff.toml'))) && hasBinary('ruff')) {
  runTool('ruff', ['check', '.'], wsRoot);
}
if (fs.existsSync(path.join(wsRoot, 'pubspec.yaml')) && hasBinary('dart')) {
  runTool('dart', ['analyze'], wsRoot);
}

// ── Gate 3: Deterministic Test Suite ──────────────────────────────────────────
process.stdout.write('[Gate 3/4] Deterministic Test Suite...\n');
if (fastMode) {
  process.stdout.write('Fast mode enabled: running fast checks (run full node scripts/gate-check.js before final delivery).\n');
  if (pkgScripts && jsRunner) {
    if (pkgScripts['test:fast']) {
      runPkgScript(jsRunner, 'test:fast', wsRoot);
    } else {
      const vitestBin = path.join(wsRoot, 'node_modules', '.bin', isWin ? 'vitest.cmd' : 'vitest');
      const jestBin = path.join(wsRoot, 'node_modules', '.bin', isWin ? 'jest.cmd' : 'jest');
      if (fs.existsSync(vitestBin)) runTool(vitestBin, ['related', '--run'], wsRoot);
      else if (fs.existsSync(jestBin)) runTool(jestBin, ['--onlyChanged', '--passWithNoTests'], wsRoot);
    }
  }
} else {
  if (pkgScripts && jsRunner) {
    if (jsRunner === 'npm' || pkgScripts.test) {
      runPkgScript(jsRunner, 'test', wsRoot);
    }
  }
  if (fs.existsSync(path.join(wsRoot, 'Cargo.toml')) && hasBinary('cargo')) {
    runTool('cargo', ['test', '--quiet'], wsRoot);
  }
  if (fs.existsSync(path.join(wsRoot, 'go.mod')) && hasBinary('go')) {
    runTool('go', ['test', './...'], wsRoot);
  }
  if (
    (fs.existsSync(path.join(wsRoot, 'pyproject.toml')) ||
      fs.existsSync(path.join(wsRoot, 'pytest.ini')) ||
      fs.existsSync(path.join(wsRoot, 'setup.py'))) &&
    hasBinary('pytest')
  ) {
    runTool('pytest', ['-q'], wsRoot);
  }
  if (fs.existsSync(path.join(wsRoot, 'pubspec.yaml')) && hasBinary('flutter')) {
    runTool('flutter', ['test'], wsRoot);
  }
}

const validateSkillsPath = path.join(wsRoot, 'scripts', 'validate-skills.js');
if (fs.existsSync(validateSkillsPath)) {
  runTool(process.execPath, [validateSkillsPath], wsRoot);
}

// ── Gate 4: Redacted Secret, Debugger & Test-Skip Scan (Diff + Untracked) ─────
process.stdout.write('[Gate 4/4] Basic Secret & Debug Leftover Scan...\n');

const SECRET_RULES = [
  { id: 'aws-access-key', re: /AKIA[0-9A-Z]{16}/ },
  { id: 'openai-or-sk-key', re: /\bsk-(?:proj-)?[a-zA-Z0-9_-]{20,}/ },
  { id: 'stripe-live-key', re: /\b[rs]k_live_[0-9a-zA-Z]{16,}/ },
  { id: 'github-pat', re: /\b(?:ghp_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9_]{22,})/ },
  { id: 'google-api-key', re: /\bAIza[0-9A-Za-z_-]{35}/ },
  { id: 'slack-token', re: /\bxox[baprs]-[0-9A-Za-z-]{10,}/ },
  { id: 'private-key-header', re: new RegExp('-----BEGIN [A-Z0-9 ]*' + 'PRIVATE KEY-----') },
  { id: 'uri-embedded-password', re: /[a-z]+:\/\/[^/\s:@]+:[^/\s@]{8,}@(?!example\.|localhost|127\.0\.0\.1)/i },
];

const DEBUGGER_RE = new RegExp('(?:^|[^A-Za-z0-9_$])deb' + 'ugger\\s*;');
const ONLY_TRAP_RE = /(?:describe|it|test)\.only\s*\(/;

function scanUnifiedDiff(diffText, findings) {
  let curFile = '';
  let curLine = 0;
  for (const rawLine of String(diffText || '').split(/\r?\n/)) {
    if (rawLine.startsWith('+++ b/')) {
      curFile = rawLine.slice(6).replace(/\\/g, '/');
      continue;
    }
    if (rawLine.startsWith('+++ ')) continue;
    if (rawLine.startsWith('@@ ')) {
      const m = rawLine.match(/\+(\d+)/);
      curLine = m ? parseInt(m[1], 10) - 1 : 0;
      continue;
    }
    if (!curFile || isLockfileOrArtifact(curFile)) continue;
    if (rawLine.startsWith('+') && !rawLine.startsWith('+++')) {
      curLine++;
      const added = rawLine.slice(1);
      for (const rule of SECRET_RULES) {
        if (rule.re.test(added)) {
          findings.push({ file: curFile, line: curLine, rule: rule.id });
        }
      }
      if (!/\.md$/i.test(curFile) && DEBUGGER_RE.test(added)) {
        findings.push({ file: curFile, line: curLine, rule: 'debugger-statement' });
      }
      if (/\.(?:test|spec)\.[jt]sx?$/i.test(curFile) && ONLY_TRAP_RE.test(added)) {
        findings.push({ file: curFile, line: curLine, rule: 'exclusive-test-only' });
      }
    } else if (!rawLine.startsWith('-')) {
      curLine++;
    }
  }
}

function scanUntrackedFiles(wsRoot, findings) {
  let buf;
  try {
    buf = execFileSync('git', ['ls-files', '-z', '--others', '--exclude-standard'], {
      cwd: wsRoot,
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch {
    return;
  }
  const relFiles = buf
    .toString('utf8')
    .split('\0')
    .filter(Boolean)
    .map((f) => f.replace(/\\/g, '/'));

  for (const rel of relFiles) {
    if (isLockfileOrArtifact(rel)) continue;
    const abs = path.join(wsRoot, rel);
    let rawBuf;
    try {
      const st = fs.statSync(abs);
      if (!st.isFile() || st.size > 2 * 1024 * 1024) continue;
      rawBuf = fs.readFileSync(abs);
    } catch {
      continue;
    }
    if (rawBuf.includes(0)) continue; // skip binary files
    const lines = rawBuf.toString('utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const text = lines[i];
      for (const rule of SECRET_RULES) {
        if (rule.re.test(text)) {
          findings.push({ file: rel, line: i + 1, rule: rule.id });
        }
      }
      if (!/\.md$/i.test(rel) && DEBUGGER_RE.test(text)) {
        findings.push({ file: rel, line: i + 1, rule: 'debugger-statement' });
      }
      if (/\.(?:test|spec)\.[jt]sx?$/i.test(rel) && ONLY_TRAP_RE.test(text)) {
        findings.push({ file: rel, line: i + 1, rule: 'exclusive-test-only' });
      }
    }
  }
}

const findings = [];
if (hasBinary('git') && fs.existsSync(path.join(wsRoot, '.git'))) {
  scanUnifiedDiff(gitText(['--no-pager', 'diff', '--cached', '-U0'], wsRoot), findings);
  scanUnifiedDiff(gitText(['--no-pager', 'diff', '-U0'], wsRoot), findings);
  scanUntrackedFiles(wsRoot, findings);
}

if (findings.length > 0) {
  for (const f of findings) {
    process.stderr.write(`  [Gate 4] ${f.file}:${f.line} [${f.rule}]\n`);
  }
  process.stderr.write('FAIL: Potential secret or debugger statement detected in diff.\n');
  process.exit(1);
}

if (!fastMode) {
  const postFp = computeFingerprintInfo(wsRoot);
  if (postFp.fp && postFp.fpPath) {
    try {
      fs.mkdirSync(path.dirname(postFp.fpPath), { recursive: true });
      fs.writeFileSync(
        postFp.fpPath,
        JSON.stringify({ fingerprint: postFp.fp, passedAtMs: Date.now(), mode: 'full' }, null, 2) + '\n'
      );
    } catch {}
  }
}

process.stdout.write('ALL SOFTWARE 1.0 GATES PASSED.\n');
