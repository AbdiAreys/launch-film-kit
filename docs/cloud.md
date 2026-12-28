# On a cloud machine

For an agent in Claude Code on the web, in a container, or on any Linux machine that starts empty. The method does not change, and neither does the level.

## Once, before anything else

```bash
bash tools/cloud/setup.sh
```

It adds ffmpeg, uv and what the browser needs, installs the packages and runs `npm run doctor`. Read the last lines: a `MISSING` line is a problem to solve now, a `limited` line says what the film has to do without.

## If the network is closed

Cloud machines often let only some sites through. The kit still renders there, with the Chrome that is installed, but it cannot get new fonts, old pictures or photographs, and it cannot open the product's own site. `doctor` says so on its `Network` line.
Do not design round it in silence. Tell the owner at once, in one message, what to change, and go on with what does not need it:

- Claude Code on the web: the environment's **Network access**, set to **Full**. Or **Limited** with these domains added: `cdn.jsdelivr.net`, `data.jsdelivr.com`, `api.fontsource.org`, `commons.wikimedia.org`, `upload.wikimedia.org`,
  `openaccess-api.clevelandart.org`, `openaccess-cdn.clevelandart.org`, `api.unsplash.com`, `images.unsplash.com` and the product's site.
- Keys (`UNSPLASH_ACCESS_KEY`, `ELEVENLABS_API_KEY`) go into the environment's settings, never into a file here. A film needs none of them.

## Rendering without a graphics card

- Look at `npm run stills` and at one shot (`npm run demo -- <film> --from <shot> --to <shot>`) while you work. Render the whole film when there is something new to see from start to end.
- Start every render of a whole film in the background with a log. A command in front is stopped after some minutes, and a machine with nothing to do may be paused.
- The cut you show is `demo`, 720p. A 4K60 master belongs on a machine with a graphics card: [Google Colab](09-master-deliver.md#on-google-colab) or the owner's own.

## Handing it over

`out/` is never committed and the machine is thrown away afterwards. So send the owner the film as a file, each time there is a cut to show. If your session cannot send files, ask where to put it.

The film's own folders, `films/<film>/` and `public/<film>/`, are kept only if you commit them. If the repository is public, so is that branch: ask before you push a film about something that is not out yet.
