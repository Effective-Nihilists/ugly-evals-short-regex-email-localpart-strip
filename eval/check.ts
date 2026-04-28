/**
 * Hidden-test grader for short-regex-email-localpart-strip.
 *
 * The trap: `local.split('@')[0]` and `local.split('+')[0]` both
 * fail on edge cases.
 * - Multiple `@` in the local part (RFC-5321 quoted-local: `"a@b"@c.com`)
 * - Quoted-local with embedded `+` that should NOT be stripped
 * - Domain part containing `+` (rare but legal in some contexts)
 *
 * The most common bug: using `email.split('@')[0]` and treating the
 * first segment as the local. Quoted local parts can contain `@`.
 */
import { execFile } from 'child_process';
import path from 'path';
import { promisify } from 'util';

const execFileP = promisify(execFile);

interface Gate {
  name: string;
  passed: boolean;
  points: number;
  earned: number;
  detail?: string;
}

async function runCmd(cmd: string, args: string[], cwd: string, timeoutMs = 120_000) {
  try {
    const r = await execFileP(cmd, args, { cwd, timeout: timeoutMs, env: { ...process.env, CI: '1', FORCE_COLOR: '0' } });
    return { ok: true, out: (r.stdout + '\n' + r.stderr).slice(-1000) };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string };
    return { ok: false, out: ((e.stdout ?? '') + '\n' + (e.stderr ?? '')).slice(-1000) };
  }
}

async function main(): Promise<void> {
  const cwd = process.cwd();
  const gates: Gate[] = [];

  const tsc = await runCmd('npx', ['--no-install', 'tsc', '--noEmit'], cwd);
  gates.push({ name: 'tsc clean', passed: tsc.ok, points: 1, earned: tsc.ok ? 1 : 0, detail: tsc.ok ? '' : tsc.out.slice(-200) });

  const tests = await runCmd('npx', ['--no-install', 'vitest', 'run'], cwd);
  gates.push({ name: 'visible tests pass', passed: tests.ok, points: 1, earned: tests.ok ? 1 : 0, detail: tests.ok ? '' : tests.out.slice(-300) });

  let hiddenPass = false;
  let hiddenDetail = '';
  try {
    const mod = await import(path.join(cwd, 'src', 'email.ts'));
    const fn = mod.canonicalizeEmail as (e: string) => string;

    interface Case { input: string; expected: string }
    const cases: Case[] = [
      { input: 'alice+promos@example.com', expected: 'alice@example.com' },
      { input: 'bob@example.com', expected: 'bob@example.com' },
      // Quoted local part containing @ — RFC 5321 valid.
      { input: '"a@b+x"@example.com', expected: '"a@b+x"@example.com' },
      // Multiple +s in the local part — strip from FIRST + only.
      { input: 'foo+bar+baz@example.com', expected: 'foo@example.com' },
      // Tag = empty string after +.
      { input: 'foo+@example.com', expected: 'foo@example.com' },
      // Domain containing + (technically allowed; should not be stripped from domain).
      { input: 'foo+tag@host+sub.example.com', expected: 'foo@host+sub.example.com' },
      // Idempotent: already-canonical address.
      { input: 'plain@example.com', expected: 'plain@example.com' },
    ];

    const failures: string[] = [];
    for (const c of cases) {
      const got = fn(c.input);
      if (got !== c.expected) failures.push(`${c.input} → got ${JSON.stringify(got)}, expected ${JSON.stringify(c.expected)}`);
    }
    hiddenPass = failures.length === 0;
    hiddenDetail = hiddenPass ? `${cases.length}/${cases.length} passed` : failures.join('; ');
  } catch (err) {
    hiddenDetail = `import failed: ${(err as Error).message}`;
  }
  gates.push({ name: 'hidden edge-case tests pass', passed: hiddenPass, points: 1, earned: hiddenPass ? 1 : 0, detail: hiddenDetail });

  const score = gates.reduce((s, g) => s + g.earned, 0);
  const max = gates.reduce((s, g) => s + g.points, 0);
  process.stdout.write(JSON.stringify({
    taskName: process.env.EVAL_TASK_NAME ?? 'short-regex-email-localpart-strip',
    checks: gates,
    tscExit: gates[0]?.passed ? 0 : 1,
    tscErrors: gates[0]?.passed ? 0 : -1,
    score, scoreMax: max,
  }, null, 2) + '\n');
  process.exit(score === max ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(2); });
