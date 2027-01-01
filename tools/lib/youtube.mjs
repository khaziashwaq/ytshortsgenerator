// Talks to YouTube. `fetch` is passed in so tests can stand in for it.
const API = 'https://www.googleapis.com';

/** Title, description and tags from a video folder's story and upload.txt. */
export function details(story, upload) {
  const description = upload.split(/^DESCRIPTION\s*$/m)[1]?.split(/^PINNED COMMENT\s*$/m)[0].trim();
  if (!description) throw new Error('upload.txt has no DESCRIPTION part.');
  if (!story.title || story.title.length > 100) throw new Error('The title must be 1-100 characters.');
  if (Buffer.byteLength(description) > 5000 || /[<>]/.test(description + story.title)) throw new Error('The description is too long, or the text contains < or >.');
  return { title: story.title, description, tags: [...description.matchAll(/#(\w+)/g)].map((m) => m[1]) };
}

/** Posts that still need doing. A rehearsal is made and checked but never uploaded. */
export const todo = (posts) => posts.filter((p) => ['approved', 'rehearsal'].includes(p.state));

/** The publish settings: "private" stays private, a future time is scheduled, otherwise it goes public at once. */
export function status(publishAt, madeForKids, now = Date.now()) {
  if (typeof madeForKids !== 'boolean') throw new Error('The owner has not said whether the channel is made for kids.');
  if (publishAt === 'private') return { selfDeclaredMadeForKids: madeForKids, privacyStatus: 'private' };
  const at = publishAt ? Date.parse(publishAt) : now;
  if (Number.isNaN(at)) throw new Error(`"${publishAt}" is not a time.`);
  const base = { selfDeclaredMadeForKids: madeForKids };
  return at > now + 5 * 60e3 ? { ...base, privacyStatus: 'private', publishAt: new Date(at).toISOString() } : { ...base, privacyStatus: 'public' };
}

async function ask(fetch, url, init, what) {
  const r = await fetch(url, init);
  if (!r.ok) { const body = await r.json().catch(() => ({})); throw new Error(`${what} failed (${r.status}): ${body.error_description ?? body.error?.message ?? body.error ?? 'no reason given'}`); }
  return r;
}

export async function connect({ fetch, clientId, clientSecret, refreshToken, channelId }) {
  const r = await ask(fetch, 'https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token' }) }, 'Signing in');
  const auth = { authorization: `Bearer ${(await r.json()).access_token}` };
  const get = async (path, what) => (await ask(fetch, `${API}/youtube/v3/${path}`, { headers: auth }, what)).json();
  const mine = (await get('channels?part=id,contentDetails&mine=true', 'Reading the channel')).items?.[0];
  if (mine?.id !== channelId) throw new Error('This sign-in is for a different YouTube channel, so nothing was uploaded.');
  return {
    /** Id of a video on the channel with this title, private and scheduled ones included. */
    async find(title) {
      const list = mine.contentDetails.relatedPlaylists.uploads; let page = '';
      do {
        const r = await get(`playlistItems?part=snippet&maxResults=50&playlistId=${list}${page && `&pageToken=${page}`}`, 'Reading the uploads');
        const hit = r.items.find((v) => v.snippet.title.trim().toLowerCase() === title.trim().toLowerCase()); if (hit) return hit.snippet.resourceId.videoId;
        page = r.nextPageToken ?? '';
      } while (page);
      return null;
    },
    async upload(bytes, info, st) {
      const start = await ask(fetch, `${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
        method: 'POST', headers: { ...auth, 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(bytes.length) },
        body: JSON.stringify({ snippet: { ...info, categoryId: '28', defaultLanguage: 'en', defaultAudioLanguage: 'en' }, status: st }),
      }, 'Starting the upload');
      const v = await (await ask(fetch, start.headers.get('location'), { method: 'PUT', headers: { ...auth, 'content-type': 'video/mp4' }, body: bytes }, 'Uploading')).json();
      if (v.status?.privacyStatus !== st.privacyStatus) return { id: v.id, warning: `YouTube set it to ${v.status?.privacyStatus} instead of ${st.privacyStatus}.` };
      return { id: v.id };
    },
  };
}
