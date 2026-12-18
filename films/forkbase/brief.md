# Forkbase: intake

Short version of the brief for the film, answered before any creative work.

1. **The product.** Forkbase is an invented database-branching tool for developers: it creates a branch of a 48 GB
   production database in under a second without copying it (copy-on-write), so you can break things on the branch and
   reset it. No UI code or demo account exists; every screen and number is invented.
2. **Claims.** Only the numbers in the brief appear on screen: 48 GB, 0.9 s, 0 bytes, `DELETE 412,890`, `(0.4 s)`,
   `38 failed`, `reset in 0.1 s`, `412 passed`, 14 ink plates, 6 prod commits, 2 orange commits. Nothing else is claimed.
3. **Brand.** No logo and no mascot; the wordmark is `Forkbase.` in Space Grotesk 700. Paper `#F2F1EC`, ink `#111214`,
   mute `#8A8C90`, rules `#D9D8D2`, one signal orange `#FF4F00`; no green anywhere. Fonts: JetBrains Mono 400/700 for
   terminal and labels, Space Grotesk 700 for the big lines (both Google Fonts, OFL). Banned looks: gradients, stock
   icons, emoji, pills, corner radii over 8 px, crossfades, opacity fades on type.
4. **References.** None supplied as files. The film is built from the brief's own shots, look and sound, using the
   launch-film-kit method.
5. **Delivery.** 16:9, 1920x1080 at 30 fps designed, 4K60 master later; 16 bars at 120 BPM = 960 frames = 32 s. No
   posting channel or deadline given.
6. **Budgets.** No paid tools: score on the CC0 sample instruments, foley modelled from physics and noise, Blender local.
7. **Hard rules.** No AI video, no AI faces, no people, no hands. No real brands, logos, URLs or domains. Banned words
   stay in `banned.txt`. Every frame is a pure function of the frame number; all frame numbers live in `timing.ts`.
8. **The machine.** NVIDIA RTX 5070 Laptop GPU with OptiX, Blender 5.3; the one Blender shot (`plates`) is 180 frames at
   1080p, 48 samples with the harness denoiser, about 2 s a frame.
