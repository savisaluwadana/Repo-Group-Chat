# Repo Group Chat

Your repos have a group chat. You're not in it.

Type a GitHub username and read what the repositories have been saying: which one is the favourite, which one hasn't been opened since March, and which one only lasted a day. Then save the best moment as a picture.

**Live:** https://repo-group-chat.vercel.app

## How it works

No AI, no server, no login and no API key. The page reads public GitHub data in the browser, works out what is true about each repository, and picks from jokes written by hand. The same username always gets the same chat, and "Read another chat" gives a new one.

| File | What it does |
| --- | --- |
| `chat.js` | The jokes, and the rules for when each one applies |
| `draw.js` | The faces and the shareable picture |
| `app.js` | Loading, playback and sharing |
| `chat.test.mjs` | Checks that the jokes match the data |

## Run it

```bash
python3 -m http.server
node --test
```

## Add a joke

Add a scene in `scenes()` in `chat.js`. Give it an id, a weight, the condition that makes it true, and its lines. Keep it about the code, never about the person.

The Gabarito typeface is used under the SIL Open Font License. Not affiliated with GitHub.
