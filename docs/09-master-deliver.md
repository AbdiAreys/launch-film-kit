# The 4K60 master and delivery

The master is not an upscale and not a frame blend. Every frame is rendered at 3840x2160 at its own time:

- Remotion evaluates the film at half-frame times, in the `<id>-60` composition rendered at scale 2.
- Blender renders two frames for every 30 fps frame (`--hi`).
- 30 fps frame N is 60 fps frame 2N, so every cut, cue and the mix line up with no change.

Text stays razor sharp. On the first film this took about 4 hours of GPU time for Blender and about 1 hour of CPU time
for Remotion, mostly unattended, plus a second master after a font problem.

**On a small computer** (under 8 threads or 12 GB of memory), deliver `npm run render -- <id> --light`: 720p, 30 fps, with sound, drawn two frames at a time with a quarter of the blur samples. It is the same film, and it is
enough for a phone or a feed. A 4K master of it can be made later, on [Google Colab](#on-google-colab) or another machine.

## What you need before starting

- The owner has accepted the picture (`08-review-loop.md`). Starting earlier means re-rendering hours of work: picture
  changes on the second day forced a second master on the first film.
- The mix is final in `public/<id>/audio/` and `npm run check -- <id>` is clean.
- The machine is prepared: power mode, process priority, GPU and free disk, as in
  [01-intake](01-intake.md#4-prepare-the-machine-now-not-at-2-am).

`npm run master` stops while a frame of the film [has not been looked at](08-review-loop.md#every-single-frame).

## Steps

### 1. 4K stills first

```bash
npm run stills -- <id> every:60 --scale 2 --sheet 6      # a still every bar at 120 BPM, at 3840x2160
```

Render a 4K still at the key frame of every shot and look at each one. Only 4K shows 3D cards clipping, a soft UI
texture, a retouch notch and a font that was measured before it loaded. Fix them now. Fixing one after the queue costs
the queue.

### 2. Blender at 4K60

```bash
npm run 3d -- <id> --hi
```

This renders every 3D shot of the film at `--hi` into `<shot>-4k60/` and packs it. Finished frames are kept, so start
the command again after any stop or sleep. The next command scans `public/<id>/3d/` first and registers the `-4k60`
sequences. Until a shot's 4K60 sequence is complete, the 60 fps film plays its 1080p images for that shot.

[05-blender](05-blender.md#how-long-it-takes) has per-frame times and how to estimate yours. Run it in the background, with
nothing else on the GPU.

### 3. The master

```bash
npm run master -- <id>                  # 3840x2160, 60 fps
npm run master -- <id> --resume         # after a crash, a sleep or a power cut
```

Before it starts, `master` times a few frames and prints an honest estimate. It says if any hi-res 3D is missing. Then
it:

1. Bundles the film fresh. A reused bundle renders old code, so never point it at an old one.
2. Renders `<id>-60` in chunks, with a marker file per finished chunk. A stop costs at most one chunk.
3. Checks each chunk's frame count and its first frames against single frames rendered on their own. That catches off-by-one errors and the
   font race: a chunk that begins mid-shot used to measure the fallback font before the font gate existed.
4. Joins the chunks without re-encoding, muxes the mix, and tags the stream BT.709.
5. Writes the deliverables and prints a table: duration, fps, size, integrated loudness, true peak.

Speed: about 1 frame a second at 3840x2160 on an 8-core laptop at full power, so 3024 frames (50.4 s at 60 fps) take
about 50 minutes a pass. Leaving the power mode on saving cost an estimated 30 to 60 minutes. Eight browser tabs in parallel
was enough; 14 gained nothing (`--concurrency`).

### 4. What it writes

| File | Spec |
| --- | --- |
| `<id>-master.mp4` | 3840x2160, 60 fps, H.264 High, CRF about 16 (80 Mbps cap), 2 s keyframes, BT.709, AAC 320k |
| `<id>-1080p60.mp4` | 1920x1080 at 60 fps |
| `<id>-preview.mp4` | The phone copy. Under 30 MB, for chat and email. The first film's was 25 MB |
| `<id>-poster.jpg` | A frame from the brand moment |
| `<id>-keyframes.jpg` | An evenly spaced contact sheet |

The first film's master was about 99 MB. All of them land in `out/<id>/`. For a 1080p30 delivery,
`npm run render -- <id>` already makes one.

### 5. Look before you send

- Open the keyframe sheet and look at every tile.
- Watch the chunk seams, and pull full frames at the brand moment and the end card.
- Confirm the last frame is what the ending promises. If the film fades, it must reach black.
- Read the table. Integrated loudness should be -14 LUFS within 0.5 and true peak at or below -1 dBTP. If either is
  off, the delivery is not done.
- Watch the phone copy on a phone.

### 6. Deliver

- **To the owner's phone:** the phone copy and the keyframe sheet, each under 30 MB. Files over about 30 MB did not
  arrive on the first film, and one send failed outright before the retry worked.
- **The master stays on the machine.** Give its path and size.
- **Credits:** `films/<id>/credits.md` goes wherever the film is posted.
- **Spend:** read it off the account balances. Do not estimate.
- **Keep the previous master** in a dated folder until the owner confirms the new one.
- Commit the source. Never commit `out/` (renders and generated files) or `.env`.

## On Google Colab

When your own machine is busy, or has no graphics card, a Colab GPU renders the same film. An L4 machine (12 processors,
Colab Pro) drew 1080p at about 18 frames a second, close to a desktop RTX 5070, and its frames matched the desktop's.
Motion blur (`Shutter`) draws each fast frame 32 times, so a film with much of it renders several times slower.

1. **Pack, here.** `bash tools/colab/pack.sh <film> [film...]` puts the film and the kit in one file, `out/colab/kit.tgz`, without
   `node_modules` and `out`. On Windows run it in Git Bash. Finish the mix first: the sound samples stay behind. The pack holds your
   film, so upload it only to an account you trust with it.
2. **Unpack, on Colab.** Runtime, Change runtime type, L4 GPU. Upload the pack in the Files panel, then in a cell. The last script installs
   Node, what Chrome needs and the GPU driver's address, and runs `npm ci`:

   ```bash
   %%bash
   mkdir -p /content/kit && tar -xzf /content/kit.tgz -C /content/kit && bash /content/kit/tools/colab/setup.sh
   ```

3. **Render detached, with a log,** so the notebook stays free:

   ```bash
   %%bash
   cd /content/kit && export LAUNCH_GL=angle-egl
   nohup npm run master -- <film> --scale 1 --fps 60 --concurrency 9 > /content/master.log 2>&1 &
   ```

4. **Look at the log** until it says the film is written: `!tail -n 5 /content/master.log`. After a crash, run step 3 again with `--resume`.
5. **Bring back one file,** because Chrome asks before a site may download several in a row. Then check that it arrived whole:

   ```bash
   %%bash
   cd /content/kit/out && tar -cf /content/film.tar --exclude=master <film> && sha256sum /content/film.tar
   ```

   Download `film.tar` from the Files panel and run `sha256sum film.tar` here (`certutil -hashfile film.tar SHA256` in a Windows prompt). The
   two numbers must be the same.

- `LAUNCH_GL=angle-egl` is needed for every command that draws: plain `angle` finds no WebGL on Linux without a screen.
- Compare a few stills with your own machine's before the long render. A missing font shows there.
- `bar`, `smooth` and the other measuring commands also need `uv`: `!pip install uv`.
- A 2D canvas that makes tens of thousands of `drawImage` calls in one frame can hang there, although a desktop draws it.
  Ask for `getContext('2d', {willReadFrequently: true})`, which draws on the processor instead.
- The machine and its files are deleted when it disconnects. Download the film, then choose Runtime, Disconnect and
  delete runtime, because it uses compute units for as long as it is on.

## Gate

`npm run master` ended with its table and no failed check. The keyframe sheet, the chunk seams, the brand moment and the
end card have been looked at. The owner has the phone copy and the path to the master.
