// Fetches every comment of a Reddit thread through a real Chrome window.
// Reddit blocks curl, headless browsers, and its .json API from this network,
// but the normal thread page still loads in a regular Chrome. Start one with:
//   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
//     --remote-debugging-port=9333 --user-data-dir="$HOME/.cache/bte-reddit-chrome"
// Usage: node reddit-comments.mjs <thread-url> [port] > comments.json
const [url, port = "9333"] = process.argv.slice(2);
if (!url) { console.error("Usage: node reddit-comments.mjs <thread-url> [port]"); process.exit(2); }

const tab = await (await fetch(`http://localhost:${port}/json/new?${url}`, { method: "PUT" })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const evaluate = (expression) =>
  new Promise((resolve) => {
    const n = ++id;
    const on = (e) => {
      const m = JSON.parse(e.data);
      if (m.id === n) { ws.removeEventListener("message", on); resolve(m.result?.result?.value); }
    };
    ws.addEventListener("message", on);
    ws.send(JSON.stringify({ id: n, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (let i = 0; i < 40 && !(await evaluate("document.querySelectorAll('shreddit-comment').length")); i++) await sleep(500);

// Click "more replies" and "view more comments" until the count stops growing.
let last = -1;
for (let stable = 0; stable < 3; ) {
  const count = await evaluate(`(() => {
    window.scrollTo(0, document.body.scrollHeight);
    const clickables = [...document.querySelectorAll('shreddit-comment-tree button, faceplate-partial button, shreddit-comment button')]
      .filter((b) => /more repl|more comment|view more/i.test(b.innerText || ''));
    clickables.forEach((b) => b.click());
    return document.querySelectorAll('shreddit-comment').length;
  })()`);
  stable = count === last ? stable + 1 : 0;
  last = count;
  await sleep(1500);
}

const result = await evaluate(`(() => {
  const post = document.querySelector('shreddit-post');
  const comments = [...document.querySelectorAll('shreddit-comment')].map((c) => ({
    id: c.getAttribute('thingid'),
    parent: c.getAttribute('parentid') || 'root',
    depth: Number(c.getAttribute('depth')),
    author: c.getAttribute('author'),
    score: Number(c.getAttribute('score')),
    created: c.querySelector('time')?.getAttribute('datetime'),
    // The body sits inside <details>; skip bodies of nested replies.
    body: [...c.querySelectorAll('[slot="comment"]')].find((b) => b.closest('shreddit-comment') === c)?.innerText.trim() ?? '',
  }));
  return {
    title: post?.getAttribute('post-title'),
    score: Number(post?.getAttribute('score')),
    num_comments: Number(post?.getAttribute('comment-count')),
    comments,
  };
})()`);

await fetch(`http://localhost:${port}/json/close/${tab.id}`);
ws.close();
console.log(JSON.stringify(result, null, 1));
console.error(`${result.comments.length} of ${result.num_comments} comments`);
process.exit(0);
