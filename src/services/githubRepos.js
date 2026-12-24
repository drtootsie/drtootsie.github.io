export const GITHUB_USERNAME = 'drtootsie';
export const GITHUB_REPOS_CACHE_KEY = 'drtootsie.github.repos.v1';
export const GITHUB_REPOS_CACHE_TTL_MS = 15 * 60 * 1000;

/**
 * Normalizes a raw GitHub REST API repository payload into the fields
 * needed by the GitHubProjects page.
 */
export function normalizeGitHubRepo(repo) {
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name || `${GITHUB_USERNAME}/${repo.name}`,
    description: repo.description || '',
    htmlUrl: repo.html_url,
    homepage: repo.homepage ? repo.homepage.trim() : '',
    language: repo.language || 'Other',
    topics: Array.isArray(repo.topics) ? repo.topics : [],
    stargazersCount: Number(repo.stargazers_count || 0),
    forksCount: Number(repo.forks_count || 0),
    updatedAt: repo.updated_at || '',
    pushedAt: repo.pushed_at || repo.updated_at || '',
    fork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
  };
}

/**
 * Filters out forks/archived repositories by default and sorts by most
 * recently pushed/updated descending.
 */
export function filterAndSortRepos(
  repos,
  { includeForks = false, includeArchived = false } = {}
) {
  if (!Array.isArray(repos)) return [];
  return repos
    .filter((repo) => (includeForks || !repo.fork) && (includeArchived || !repo.archived))
    .sort((a, b) => {
      const timeA = Date.parse(a.pushedAt || a.updatedAt || '') || 0;
      const timeB = Date.parse(b.pushedAt || b.updatedAt || '') || 0;
      if (timeB !== timeA) return timeB - timeA;
      return b.stargazersCount - a.stargazersCount;
    });
}

function readCachedRepos(cacheKey) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || typeof parsed.fetchedAt !== 'number') {
      return null;
    }
    if (Date.now() - parsed.fetchedAt > GITHUB_REPOS_CACHE_TTL_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedRepos(cacheKey, repos, fetchedAt) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(cacheKey, JSON.stringify({ repos, fetchedAt }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Fetches public repositories for a GitHub user via the GitHub REST API,
 * using sessionStorage caching to avoid unnecessary rate-limit pressure.
 */
export async function fetchPublicRepos({
  username = GITHUB_USERNAME,
  fetchImpl = globalThis.fetch,
  forceRefresh = false,
  signal,
} = {}) {
  const cacheKey = `${GITHUB_REPOS_CACHE_KEY}:${username}`;
  if (!forceRefresh) {
    const cached = readCachedRepos(cacheKey);
    if (cached) {
      return {
        repos: cached.repos,
        fetchedAt: cached.fetchedAt,
        fromCache: true,
      };
    }
  }

  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch API is unavailable in this environment.');
  }

  const url = `https://api.github.com/users/${encodeURIComponent(
    username
  )}/repos?type=owner&sort=updated&per_page=100`;

  const response = await fetchImpl(url, {
    headers: {
      Accept: 'application/vnd.github+json',
    },
    signal,
  });

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error('GitHub API rate limit reached. Please try again shortly.');
    }
    throw new Error(`GitHub API request failed (${response.status}).`);
  }

  const payload = await response.json();
  const normalized = filterAndSortRepos(
    Array.isArray(payload) ? payload.map(normalizeGitHubRepo) : []
  );
  const fetchedAt = Date.now();
  writeCachedRepos(cacheKey, normalized, fetchedAt);

  return {
    repos: normalized,
    fetchedAt,
    fromCache: false,
  };
}
