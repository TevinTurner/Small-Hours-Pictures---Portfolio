# iPhone check (do this before the site goes live)

The automated tests ran Chrome's engine. iPhones use Safari's, so check these by eye on your own phone, on the Vercel preview link. About five minutes.

1. **Open the preview link in Safari** (not in an app's built-in browser). The ident plays: "Small" comes into focus, the l's draw down into the H, the crossbar lights amber, "PICTURES" appears. Tap to check it skips.
2. **The logo in the header** has its soft glow and the amber crossbar. (If it looks flat white with no glow, tell me: that's the one Safari-specific risk.)
3. **The grain** is barely there and doesn't flicker or band.
4. **Tap "Production No. 001."** Black bars close and open between pages, and the page warms into amber.
5. **On the show page,** tap "How it was made": it opens and closes.
6. **Rotate the phone** to landscape and back: nothing spills off the side.
7. **About, Résumé, Contact** in the header all fit on one line and work.
8. **Scroll to the bottom:** the end credits roll up once.
9. **Settings → Accessibility → Motion → Reduce Motion: on.** Reload: no ident, no bars, everything still readable. Turn it back off.
10. **Back button** after visiting a show: you land on the home page with no black bars stuck on screen.

Anything off: screenshot it and send it to me.
