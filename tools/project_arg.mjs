import fs from 'node:fs';
import path from 'node:path';

export function resolveProject(argv = process.argv.slice(2), root = process.cwd()) {
  let slug = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--project' && argv[i + 1]) {
      slug = argv[i + 1];
      break;
    }
    if (!argv[i].startsWith('-')) {
      slug = argv[i];
      break;
    }
  }
  if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
    throw new Error('Specify a project slug, e.g. `npm run sheet -- my-video` or `--project my-video`');
  }
  const projectDir = path.join(root, 'projects', slug);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Project not found: ${projectDir}. Create it first with: npm run new -- ${slug}`);
  }
  return { slug, projectDir };
}
