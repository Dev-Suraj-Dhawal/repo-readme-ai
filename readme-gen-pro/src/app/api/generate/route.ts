import { NextResponse } from 'next/server';
import { Octokit } from 'octokit';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import { generateReadmeWithFallback } from '@/lib/ai-agent';
import { Ratelimit } from '@upstash/ratelimit';
import { kv } from '@vercel/kv';

const ratelimit =
  process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
    ? new Ratelimit({
        redis: kv,
        limiter: Ratelimit.slidingWindow(20, '1 d'),
        analytics: true,
      })
    : null;

const LANG_TO_ICON: Record<string, string> = {
  TypeScript: 'ts',
  JavaScript: 'js',
  Python: 'python',
  Java: 'java',
  Go: 'go',
  Rust: 'rust',
  'C++': 'cpp',
  C: 'c',
  Ruby: 'ruby',
  PHP: 'php',
  Swift: 'swift',
  Kotlin: 'kotlin',
  HTML: 'html',
  CSS: 'css',
  SCSS: 'scss',
  Shell: 'bash',
};

function detectFrameworks(deps: Record<string, string> = {}): string[] {
  const keys = Object.keys(deps);
  const map: [string, string][] = [
    ['react', 'react'],
    ['next', 'nextjs'],
    ['vue', 'vue'],
    ['angular', 'angular'],
    ['express', 'express'],
    ['nest', 'nestjs'],
    ['tailwind', 'tailwind'],
    ['prisma', 'prisma'],
    ['graphql', 'graphql'],
    ['docker', 'docker'],
    ['redis', 'redis'],
    ['mongo', 'mongodb'],
    ['postgres', 'postgresql'],
  ];

  return map
    .filter(([key]) => keys.some(d => d.includes(key)))
    .map(([, icon]) => icon);
}

async function findPackageJson(octokit: Octokit, owner: string, repo: string, root: any[]) {
  const search = async (path: string) => {
    const { data } = await octokit.rest.repos.getContent({ owner, repo, path }) as any;
    return data;
  };

  if (root.some(f => f.name === 'package.json')) return search('package.json');

  for (const dir of root.filter(f => f.type === 'dir')) {
    try {
      return await search(`${dir.name}/package.json`);
    } catch {}
  }

  return null;
}

async function analyzeRepository(octokit: Octokit, owner: string, repo: string) {
  const [meta, content, langs] = await Promise.all([
    octokit.rest.repos.get({ owner, repo }),
    octokit.rest.repos.getContent({ owner, repo, path: '' }),
    octokit.rest.repos.listLanguages({ owner, repo }),
  ]);

  const root = Array.isArray(content.data) ? content.data : [];
  const files = root.map((f: any) => f.name);

  const techIcons: string[] = [];
  const primaryLang = meta.data.language || 'Unknown';

  if (LANG_TO_ICON[primaryLang]) techIcons.push(LANG_TO_ICON[primaryLang]);

  let packageManager = 'npm';
  let runCommand = 'npm run dev';

  const pkg = await findPackageJson(octokit, owner, repo, root);
  if (pkg?.content) {
    const json = JSON.parse(Buffer.from(pkg.content, 'base64').toString());
    techIcons.push(...detectFrameworks({ ...json.dependencies, ...json.devDependencies }));

    if (files.includes('pnpm-lock.yaml')) packageManager = 'pnpm';
    else if (files.includes('yarn.lock')) packageManager = 'yarn';

    if (json.scripts?.dev) runCommand = `${packageManager} run dev`;
    else if (json.scripts?.start) runCommand = `${packageManager} start`;
  }

  const uniqueIcons = Array.from(new Set(techIcons)).slice(0, 10).join(',');

  return `
Repository: ${owner}/${repo}
Primary Language: ${primaryLang}
Tech Icons: ${uniqueIcons}
Package Manager: ${packageManager}
Run Command: ${runCommand}
Files: ${files.slice(0, 30).join(', ')}
`;
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userIdentifier = session.user?.email || session.user?.name || 'anonymous';
    
    if (ratelimit) {
      const { success, limit, remaining, reset } = await ratelimit.limit(userIdentifier);
      if (!success) {
        console.warn(`[RATE LIMIT EXCEEDED] User: ${userIdentifier}`);
        return NextResponse.json(
          { error: 'Rate limit exceeded (20 per day). Try again tomorrow.' },
          {
            status: 429,
            headers: {
              'X-RateLimit-Limit': limit.toString(),
              'X-RateLimit-Remaining': remaining.toString(),
              'X-RateLimit-Reset': reset.toString(),
            },
          }
        );
      }
    }

    // Parse request body ONCE
    const body = await req.json();
    const { repoUrl, style = 'standard', prompt, benchmarkMode, targetAudience } = body;

    let readmeInput: string;

    if (prompt) {
      // If user provides a custom prompt, use it
      readmeInput = prompt;
    } else if (repoUrl) {
      // Otherwise, generate context from GitHub repo
      const cleaned = repoUrl.trim().replace(/^git@github.com:/, 'https://github.com/')
        .replace(/\.git$/, '')
        .replace(/\/+$/, '');

      const [owner, repo] = cleaned.replace('https://github.com/', '').split('/');
      if (!owner || !repo)
        return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 });

      const octokit = new Octokit({ auth: session.accessToken });
      readmeInput = await analyzeRepository(octokit, owner, repo);
    } else {
      return NextResponse.json({ error: 'Either repoUrl or prompt is required' }, { status: 400 });
    }

    // Generate README
    const { markdown, modelUsed } = await generateReadmeWithFallback(readmeInput, {
      style,
      benchmarkMode,
      targetAudience,
      enableMermaid: true,
      includeArchitecture: true,
      temperature: 0.6,
    });

    return NextResponse.json({ markdown, meta: { modelUsed } });
  } catch (error: any) {
    console.error('[API_ERROR] /api/generate:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
