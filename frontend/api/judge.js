import { timingSafeEqual } from 'node:crypto';
import { Sandbox } from '@vercel/sandbox';

const runners = {
  JAVA: { file: 'Solution.java', install: 'java-17-amazon-corretto-devel', compile: ['javac', '-proc:none', 'Solution.java'], run: ['java', '-XX:ActiveProcessorCount=1', '-Xmx128m', 'Solution'] },
  PYTHON3: { file: 'solution.py', run: ['python3', 'solution.py'] },
  CPP: { file: 'solution.cpp', install: 'gcc-c++', compile: ['g++', '-std=c++17', '-O2', 'solution.cpp', '-o', 'solution'], run: ['./solution'] },
  JAVASCRIPT: { file: 'solution.js', run: ['node', '--max-old-space-size=128', 'solution.js'] },
};

function authorized(request) {
  const secret = process.env.CODETEST_JUDGE_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const supplied = Buffer.from(request.headers.get('authorization') ?? '');
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function validJob(job) {
  return job && Object.hasOwn(runners, job.language) &&
    typeof job.code === 'string' && job.code.length > 0 && job.code.length <= 10_000 &&
    Array.isArray(job.tests) && job.tests.length > 0 && job.tests.length <= 10 &&
    job.tests.every(test => test && typeof test.input === 'string' && test.input.length <= 8_192 &&
      Number.isInteger(test.timeLimitMs) && test.timeLimitMs >= 100 && test.timeLimitMs <= 10_000);
}

async function execute(sandbox, command, timeLimitMs, input, maxFileBlocks = 4) {
  await sandbox.writeFiles([{ path: 'input.txt', content: Buffer.from(input) }]);
  const start = Date.now();
  const run = await sandbox.runCommand({
    cmd: 'bash',
    args: [
      '-c',
      'ulimit -f "$1"; timeout --kill-after=1s "$2" "${@:3}" < input.txt > stdout.txt 2> stderr.txt',
      'codetest', String(maxFileBlocks), `${timeLimitMs / 1000}s`, ...command,
    ],
  });
  const elapsedMs = Date.now() - start;
  const output = await sandbox.runCommand({
    cmd: 'timeout',
    args: ['1s', 'head', '-c', '1800', 'stdout.txt'],
  });
  const error = await sandbox.runCommand({
    cmd: 'timeout',
    args: ['1s', 'head', '-c', '200', 'stderr.txt'],
  });
  const status = run.exitCode === 0 ? 'OK' : [124, 137].includes(run.exitCode) ? 'TIMEOUT' : 'RUNTIME_ERROR';
  return { status, stdout: await output.stdout(), stderr: await error.stdout(), elapsedMs };
}

async function judge(job) {
  const runner = runners[job.language];
  const snapshot = process.env.CODETEST_TOOLCHAIN_SNAPSHOT_ID;
  const needsInstall = Boolean(runner.install && !snapshot);
  const sandbox = await Sandbox.create({
    ...(snapshot ? { source: { type: 'snapshot', snapshotId: snapshot } } : { runtime: 'node24' }),
    resources: { vcpus: 1 },
    timeout: 105_000,
    networkPolicy: needsInstall ? 'allow-all' : 'deny-all',
  });
  try {
    if (needsInstall) {
      const toolchain = await sandbox.runCommand({ cmd: 'dnf', args: ['-qy', 'install', runner.install], sudo: true });
      if (toolchain.exitCode !== 0) throw new Error('Could not provision toolchain');
      await sandbox.update({ networkPolicy: 'deny-all' });
    }
    await sandbox.writeFiles([{ path: runner.file, content: Buffer.from(job.code) }]);
    if (runner.compile) {
      const result = await execute(sandbox, runner.compile, 12_000, '', 8192);
      if (result.status !== 'OK') {
        return { cases: job.tests.map(() => ({ ...result, status: 'COMPILATION_ERROR' })) };
      }
    }

    const cases = [];
    for (const test of job.tests) {
      cases.push(await execute(sandbox, runner.run, test.timeLimitMs, test.input));
    }
    return { cases };
  } finally {
    await sandbox.stop().catch(() => {});
  }
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    if (!authorized(request)) return new Response(null, { status: 401 });

    let job;
    try {
      const body = await request.text();
      if (body.length > 100_000) return new Response(null, { status: 413 });
      job = JSON.parse(body);
    } catch {
      return Response.json({ message: 'Invalid request' }, { status: 400 });
    }
    if (!validJob(job)) return Response.json({ message: 'Invalid judge job' }, { status: 400 });

    try {
      return Response.json(await judge(job));
    } catch (error) {
      console.error('CodeTest sandbox execution failed:', error instanceof Error ? error.name : 'UnknownError');
      return Response.json({ message: 'Judge temporarily unavailable' }, { status: 503 });
    }
  },
};
