/* One interface, two back ends.
   Live: Firebase Auth + Firestore, used as soon as config.json has a projectId.
   Preview: this browser only, with labelled example posts. */
import { EMIRATES } from './places.js';

const now = () => Date.now();
export const TIP_HOSTS = ['ziina.com', 'pay.ziina.com', 'buymeacoffee.com', 'www.buymeacoffee.com', 'ko-fi.com', 'paypal.me', 'www.paypal.me', 'github.com'];
export function safeUrl(u, hosts) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:' || x.username) return null;
    if (hosts && !hosts.includes(x.hostname)) return null;
    if (hosts && x.hostname === 'github.com' && !x.pathname.startsWith('/sponsors/')) return null;
    return x.href;
  } catch { return null; }
}

export async function openStore(config) {
  return config?.firebase?.projectId ? firebaseStore(config.firebase, config.feedbackTo, config.adminEmail) : localStore();
}

/* ---------- preview ---------- */
function localStore() {
  const KEY = 'dd-preview-v1';
  const H = 36e5, ex = (id, type, ago, o) => ({ id, type, uid: 'ex-' + id, voters: [], replyCount: 0, status: 'open', tags: [], createdAt: now() - ago * H, example: true, ...o });
  const seed = {
    me: null,
    users: {},
    posts: [
      ex('p1', 'project', 20, { name: 'Example builder', title: 'Metro Minutes', body: 'Tells you which end of the platform to stand on so you exit next to the escalator.', tags: ['Flutter', 'Maps'], voters: ['a', 'b', 'c', 'd'], emirate: 'Dubai' }),
      ex('p2', 'project', 44, { name: 'Example builder', title: 'Majlis Notes', body: 'Records a meeting in mixed Arabic and English and returns clean action points.', tags: ['AI', 'Web'], voters: ['a', 'b'], emirate: 'Abu Dhabi' }),
      ex('p3', 'project', 70, { name: 'Example builder', title: 'Tide', body: 'Kitesurf conditions for Kite Beach and Fujairah on one watch face.', tags: ['iOS'], voters: ['a'], emirate: 'Fujairah' }),
      ex('c1', 'collab', 5, { name: 'Example teammate', title: 'Need a designer for an accessibility agent', body: 'I have the prototype working in Python. Looking for someone to own the interface and pitch deck.', tags: ['Design', 'Python'], challengeId: 'create-ai-agents', emirate: 'Sharjah' }),
      ex('c2', 'collab', 30, { name: 'Example teammate', title: 'Two of us, looking for a third', body: 'Backend and mobile covered. We want someone who enjoys evaluation and prompt testing.', tags: ['AI'], challengeId: 'eduhackai-05', emirate: 'Dubai' }),
      ex('l1', 'learn', 3, { name: 'Example learner', title: 'How do I test Riverpod providers?', body: 'My notifier depends on an API client and I am not sure where to put the fake.', sample: "final userProvider = FutureProvider((ref) async {\n  final api = ref.watch(apiProvider);\n  return api.fetchUser();\n});", tags: ['Flutter', 'Testing'], emirate: 'Dubai' }),
      ex('l2', 'learn', 26, { name: 'Example learner', title: 'Explain database indexes with a real case', body: 'I know what an index is, but not how to choose one. Thirty minutes on a call would be perfect.', tags: ['SQL'], emirate: 'Ajman' }),
    ],
    replies: { l1: [{ id: 'r1', uid: 'ex-h', name: 'Example helper', text: 'Override apiProvider in a ProviderContainer. I can walk you through it this evening.', createdAt: now() - 2 * H, example: true }] },
    rooms: { general: [
      { id: 'm1', uid: 'ex-1', name: 'Example member', text: 'Anyone building something for the AI Agents Championship?', createdAt: now() - 1.2 * H, example: true },
      { id: 'm2', uid: 'ex-2', name: 'Another example', text: 'Yes. Posted a request on the Challenges page, we need a designer.', createdAt: now() - 1.1 * H, example: true }] },
  };
  seed.posts[5].replyCount = 1;
  let db = seed;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed; } catch { /* storage blocked: memory only */ }
  const subs = new Set();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* memory only */ } subs.forEach(f => f()); };
  const watch = (get, cb) => { const f = () => cb(get()); subs.add(f); queueMicrotask(f); return () => subs.delete(f); };
  const id = () => Math.random().toString(36).slice(2, 11);
  const me = () => db.me && db.users[db.me];
  return {
    live: false,
    onUser: cb => watch(me, cb),
    get user() { return me() || null; },
    async signIn(_, name) { const u = id(); db.me = u; db.users[u] = { uid: u, name, skills: [], emirate: '', bio: '', createdAt: now() }; save(); },
    async signOut() { db.me = null; save(); },
    watchPosts: cb => watch(() => [...db.posts].sort((a, b) => b.createdAt - a.createdAt), cb),
    async addPost(p) { const u = me(); db.posts.push({ ...p, id: id(), uid: u.uid, name: u.name, emirate: u.emirate || '', voters: [], replyCount: 0, status: 'open', createdAt: now() }); save(); },
    async updatePost(i, patch) { Object.assign(db.posts.find(p => p.id === i), patch); save(); },
    async removePost(i) { db.posts = db.posts.filter(p => p.id !== i); save(); },
    async vote(p) { const x = db.posts.find(q => q.id === p.id), k = x.voters.indexOf(db.me); k < 0 ? x.voters.push(db.me) : x.voters.splice(k, 1); save(); },
    watchReplies: (i, cb) => watch(() => db.replies[i] || [], cb),
    async addReply(p, text) { const u = me(); (db.replies[p.id] ||= []).push({ id: id(), uid: u.uid, name: u.name, text, createdAt: now() }); db.posts.find(q => q.id === p.id).replyCount++; save(); },
    watchRoom: (r, cb) => watch(() => db.rooms[r] || [], cb),
    async send(r, text) { const u = me(); (db.rooms[r] ||= []).push({ id: id(), uid: u.uid, name: u.name, text, createdAt: now() }); save(); },
    async removeMessage(r, i) { db.rooms[r] = db.rooms[r].filter(m => m.id !== i); save(); },
    async users() { return Object.values(db.users); },
    async getUser(u) { return u === 'ex-h' ? { uid: u, name: 'Example helper', tip: '' } : db.users[u] || null; },
    async saveProfile(p) { Object.assign(me(), p); save(); },
    async counts() { const c = {}; Object.values(db.users).forEach(u => { if (u.emirate) c[u.emirate] = (c[u.emirate] || 0) + 1; }); return c; },
    async report() { },
    async register(r) { (db.regs ||= []).push({ ...r, id: id(), createdAt: now() }); save(); },
    async feedback(f) { (db.feedback ||= []).push({ ...f, id: id(), createdAt: now() }); save(); },
    async inbox(n) { return db[n] || []; },
    async removeInbox(n, i) { db[n] = (db[n] || []).filter(x => x.id !== i); save(); },
    async registrations(e) { return (db.regs || []).filter(r => r.eventId === e); },
  };
}

/* ---------- live ---------- */
async function firebaseStore(cfg, feedbackTo, adminEmail) {
  const [{ initializeApp }, A, F] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  if (cfg.emulator) { F.connectFirestoreEmulator(db, '127.0.0.1', 8080); A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); }
  const ts = d => (d?.toMillis ? d.toMillis() : now());
  const row = s => { const d = s.data({ serverTimestamps: 'estimate' }); return { ...d, id: s.id, createdAt: ts(d.createdAt) }; };
  const list = (q, cb, rev) => F.onSnapshot(q, s => { const r = s.docs.map(row); cb(rev ? r.reverse() : r); }, e => { console.error(e); cb([], e); });
  const stamp = F.serverTimestamp;
  let user = null; const subs = new Set();
  const tell = () => subs.forEach(f => f(user));
  A.onAuthStateChanged(auth, async a => {
    if (!a) { user = null; return tell(); }
    const ref = F.doc(db, 'users', a.uid);
    try {
      let s = await F.getDoc(ref);
      if (!s.exists()) {
        await F.setDoc(ref, { name: (a.displayName || 'New builder').slice(0, 40), skills: [], emirate: '', bio: '', createdAt: stamp() });
        s = await F.getDoc(ref);
      }
      const admin = (a.emailVerified && !!adminEmail && a.email === adminEmail) || await F.getDoc(F.doc(db, 'admins', a.uid)).then(x => x.exists(), () => false);
      user = { ...row(s), uid: a.uid, admin };
    } catch (e) { console.error(e); user = { uid: a.uid, name: a.displayName || 'New builder', skills: [] }; }
    tell();
  });
  const author = () => ({ uid: user.uid, name: user.name, createdAt: stamp() });
  const posts = F.collection(db, 'posts');
  return {
    live: true,
    onUser: cb => { subs.add(cb); cb(user); return () => subs.delete(cb); },
    get user() { return user; },
    async signIn(kind) { await A.signInWithPopup(auth, kind === 'github' ? new A.GithubAuthProvider() : new A.GoogleAuthProvider()); },
    signOut: () => A.signOut(auth),
    watchPosts: cb => list(F.query(posts, F.orderBy('createdAt', 'desc'), F.limit(100)), cb),
    addPost: p => F.addDoc(posts, { ...p, ...author(), emirate: user.emirate || '', voters: [], replyCount: 0, status: 'open' }),
    updatePost: (i, patch) => F.updateDoc(F.doc(posts, i), patch),
    removePost: i => F.deleteDoc(F.doc(posts, i)),
    vote: p => F.updateDoc(F.doc(posts, p.id), { voters: p.voters.includes(user.uid) ? F.arrayRemove(user.uid) : F.arrayUnion(user.uid) }),
    watchReplies: (i, cb) => list(F.query(F.collection(posts, i, 'replies'), F.orderBy('createdAt', 'asc'), F.limit(100)), cb),
    async addReply(p, text) {
      const b = F.writeBatch(db);
      b.set(F.doc(F.collection(posts, p.id, 'replies')), { ...author(), text });
      b.update(F.doc(posts, p.id), { replyCount: F.increment(1) });
      await b.commit();
    },
    watchRoom: (r, cb) => list(F.query(F.collection(db, 'rooms', r, 'messages'), F.orderBy('createdAt', 'desc'), F.limit(80)), cb, true),
    send: (r, text) => F.addDoc(F.collection(db, 'rooms', r, 'messages'), { ...author(), text }),
    removeMessage: (r, i) => F.deleteDoc(F.doc(db, 'rooms', r, 'messages', i)),
    users: async () => (await F.getDocs(F.query(F.collection(db, 'users'), F.orderBy('createdAt', 'desc'), F.limit(100)))).docs.map(s => ({ ...row(s), uid: s.id })),
    getUser: async u => { const s = await F.getDoc(F.doc(db, 'users', u)); return s.exists() ? { ...row(s), uid: u } : null; },
    async saveProfile(p) { await F.updateDoc(F.doc(db, 'users', user.uid), p); user = { ...user, ...p }; tell(); },
    async counts() {
      const c = {};
      await Promise.all(EMIRATES.map(async e => { c[e] = (await F.getCountFromServer(F.query(F.collection(db, 'users'), F.where('emirate', '==', e)))).data().count; }));
      return c;
    },
    register: r => F.addDoc(F.collection(db, 'registrations'), { ...r, createdAt: stamp() }),
    registrations: async e => (await F.getDocs(F.query(F.collection(db, 'registrations'), F.where('eventId', '==', e)))).docs.map(row),
    /* Saved for the admin inbox, and copied to the community email. One of the two is enough to count as sent. */
    async feedback(f) {
      const mail = async () => {
        if (!feedbackTo) throw new Error('No feedback address');
        const r = await fetch('https://formsubmit.co/ajax/' + feedbackTo, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: `Desert Devs feedback: ${f.kind}`, _template: 'table', _captcha: 'false', type: f.kind, message: f.text, page: f.page, ...(f.email ? { email: f.email } : {}) }) });
        const j = await r.json().catch(() => ({})); if (!r.ok || String(j.success) !== 'true') throw new Error('Feedback email: ' + (j.message || r.status));
      };
      const res = await Promise.allSettled([F.addDoc(F.collection(db, 'feedback'), { ...f, createdAt: stamp() }), mail()]);
      res.forEach(x => x.reason && console.warn(x.reason)); if (res.every(x => x.status === 'rejected')) throw res[0].reason;
    },
    inbox: async n => (await F.getDocs(F.query(F.collection(db, n), F.orderBy('createdAt', 'desc'), F.limit(100)))).docs.map(row),
    removeInbox: (n, i) => F.deleteDoc(F.doc(db, n, i)),
    report: (path, why) => F.addDoc(F.collection(db, 'reports'), { path, why, uid: user.uid, createdAt: stamp() }),
  };
}
