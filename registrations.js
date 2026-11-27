const repository = 'DJU-SWCU/contests-hackathons';

export function normalizeRepositoryUrl(value) {
  if (typeof value !== 'string') return null;
  let input = value.trim().replace(/^<|>$/g, '');
  if (/^(www\.)?github\.com\//i.test(input)) input = 'https://' + input;
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || !['github.com', 'www.github.com'].includes(url.hostname) ||
        url.username || url.password || url.port) return null;
    const parts = url.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
    if (parts.length !== 2) return null;
    const [owner, rawName] = parts;
    const name = rawName.replace(/\.git$/i, '');
    if (!/^[a-z\d-]+$/i.test(owner) || !/^[a-z\d_.-]+$/i.test(name) ||
        ['.', '..'].includes(name)) return null;
    return 'https://github.com/' + owner + '/' + name;
  } catch {
    return null;
  }
}

function formFields(body) {
  const fields = {};
  for (const section of body.replace(/\r/g, '').split(/^###\s+/m).slice(1)) {
    const newline = section.indexOf('\n');
    if (newline < 0) continue;
    const label = section.slice(0, newline).trim();
    const value = section.slice(newline + 1).trim();
    fields[label] = value === '_No response_' ? '' : value;
  }
  return fields;
}

export function registrationFromIssue(issue, events) {
  if (issue.pull_request || issue.state !== 'open' || typeof issue.body !== 'string') return null;
  const event = events.find(item => item.registrationIssuePrefix &&
    issue.title?.startsWith(item.registrationIssuePrefix));
  if (!event) return null;
  const fields = formFields(issue.body);
  const teamName = fields['팀명']?.trim();
  const repositoryUrl = normalizeRepositoryUrl(fields['GitHub 저장소 주소']);
  if (!teamName || !repositoryUrl) return null;
  return {
    id: 'registration-' + issue.number,
    eventId: event.id,
    title: teamName,
    teamName,
    summary: fields['프로젝트 소개'] || '',
    repositoryUrl,
    registrationUrl: 'https://github.com/' + repository + '/issues/' + issue.number,
    updatedAt: issue.updated_at,
    source: 'registration'
  };
}

export function mergeProjects(curated, registrations) {
  const latestTeams = new Map();
  const newest = [...registrations].sort((left, right) =>
    String(right.updatedAt).localeCompare(String(left.updatedAt)) ||
    String(right.id).localeCompare(String(left.id), undefined, { numeric: true }));
  for (const entry of newest) {
    const key = entry.eventId + ':' + entry.teamName.trim().toLocaleLowerCase();
    if (!latestTeams.has(key)) latestTeams.set(key, entry);
  }
  const projects = curated.map(item => ({ ...item }));
  for (const entry of latestTeams.values()) {
    const curatedIndex = projects.findIndex(item => item.source !== 'registration' &&
      item.eventId === entry.eventId &&
      normalizeRepositoryUrl(item.repositoryUrl)?.toLowerCase() === entry.repositoryUrl.toLowerCase());
    if (curatedIndex >= 0) {
      projects[curatedIndex] = { ...entry, ...projects[curatedIndex], teamName: entry.teamName,
        registrationUrl: entry.registrationUrl };
    } else {
      projects.push(entry);
    }
  }
  return projects;
}

export async function loadRegistrations(events, request = fetch) {
  const rows = [];
  for (let page = 1; ; page += 1) {
    const url = 'https://api.github.com/repos/' + repository +
      '/issues?state=open&sort=updated&direction=desc&per_page=100&page=' + page;
    const response = await request(url, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error('GitHub 조회 한도에 도달했습니다. 잠시 후 목록을 새로고침해 주세요.');
      }
      throw new Error('등록된 팀 정보를 불러오지 못했습니다. 목록 새로고침을 다시 눌러 주세요.');
    }
    const issues = await response.json();
    if (!Array.isArray(issues)) throw new Error('등록 목록 응답을 확인하지 못했습니다.');
    for (const issue of issues) {
      const project = registrationFromIssue(issue, events);
      if (project) rows.push(project);
    }
    if (issues.length < 100) break;
  }
  return rows;
}
