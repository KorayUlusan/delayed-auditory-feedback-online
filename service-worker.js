// DAF Online's service worker: the template. integrations/service-worker.mjs writes it to
// dist/service-worker.js with this release's VERSION, SHELL and RELEASE filled in. `astro dev` has no worker
// (src/scripts/site/serviceWorker.ts registers it in production builds only, and removes one left from
// before). Never rename /service-worker.js: the registrations out there and the kill-switch (kill-switch.js)
// depend on the address.
//
// What it is for: the page opens offline after one visit online, and a tab or app window left open across a
// release keeps its own release's files. Nothing else (no messages, push or sync: the audio lives in the page).
//   - Install: SHELL (the page, its scripts and styles, the pitch-shifter worklet, the manifest, the favicon),
//     all or nothing: if one file fails, this worker isn't installed and the current one goes on serving.
//   - A page (every navigation): network first; the copy the install stored when offline, on a 5xx or after
//     NAV_TIMEOUT_MS: its own, whatever the query (settings links, ?source=app); for a page without one the home page's,
//     offline only. Redirects, the 404 page and other answers go to the browser as they are.
//   - /static/ (Astro's output: every name carries a content hash, so a file never changes): cache first, in
//     HASHED_CACHE, which outlives releases. Each new worker keeps its own release's files and the previous
//     release's there (a page still open on it may need them) and drops the rest.
//   - The other SHELL files: cache first. Everything else (other methods, /api/, other sites, range requests,
//     images outside /static/, robots.txt): the network, untouched.
//   - Updates: the browser checks /service-worker.js (no-cache in _headers) on each visit. A new release's
//     worker installs in the background and takes over at once (skipWaiting, clients.claim) without reloading
//     anything: open pages keep running their release (the worklet is pinned in the page,
//     src/scripts/daf/audio/pitchShifter/load.ts, and their hashed files stay cached), and the next launch gets the new one. Nothing listens for the
//     change in the page, so a running session is never cut off.

const BASE = '/delayed-auditory-feedback-online/'; // the site's folder on its host: '/', or '/delayed-auditory-feedback-online/' on GitHub Pages
const VERSION = '6b43a9cf20a3'; // the first 12 hex digits of the SHA-256 of the SHELL files (and this template)
const SHELL = [
  "/delayed-auditory-feedback-online/",
  "/delayed-auditory-feedback-online/static/Changelog.astro_astro_type_script_index_0_lang.BsoirFhK.js",
  "/delayed-auditory-feedback-online/static/DAFControls.astro_astro_type_script_index_0_lang.CYsaItxG.js",
  "/delayed-auditory-feedback-online/static/Email.astro_astro_type_script_index_0_lang.YpGkU10B.js",
  "/delayed-auditory-feedback-online/static/FeedbackForm.astro_astro_type_script_index_0_lang.CcS4h_LT.js",
  "/delayed-auditory-feedback-online/static/InstallPwaButton.astro_astro_type_script_index_0_lang.BTJ3Yr3q.js",
  "/delayed-auditory-feedback-online/static/Layout.astro_astro_type_script_index_0_lang.DlrRMrTZ.js",
  "/delayed-auditory-feedback-online/static/RangeField.astro_astro_type_script_index_0_lang.CnxQLj3B.js",
  "/delayed-auditory-feedback-online/static/SiteHeader.astro_astro_type_script_index_0_lang.DXUpE7YC.js",
  "/delayed-auditory-feedback-online/static/advancedParts.Dv3vWslb.js",
  "/delayed-auditory-feedback-online/static/check-delay.LKdL15QH.js",
  "/delayed-auditory-feedback-online/static/choral-effect-dark.CHFvlyWl.svg",
  "/delayed-auditory-feedback-online/static/choral-effect-light.CnTtE3O6.svg",
  "/delayed-auditory-feedback-online/static/counts.CCIH9LPo.js",
  "/delayed-auditory-feedback-online/static/days.C57c2x8k.js",
  "/delayed-auditory-feedback-online/static/feedback-loop-dark.CR6mr8jx.svg",
  "/delayed-auditory-feedback-online/static/feedback-loop-light.BJklYO0p.svg",
  "/delayed-auditory-feedback-online/static/guide.An94q0mG.js",
  "/delayed-auditory-feedback-online/static/hear-yourself-dark.DfimraJg.svg",
  "/delayed-auditory-feedback-online/static/hear-yourself-light.Ew8i2jsg.svg",
  "/delayed-auditory-feedback-online/static/heard.9Yzmg7li.js",
  "/delayed-auditory-feedback-online/static/help.DchpG_qX.js",
  "/delayed-auditory-feedback-online/static/homeDelay.DAQvjE7_.js",
  "/delayed-auditory-feedback-online/static/index.Del6aOWd.css",
  "/delayed-auditory-feedback-online/static/keptBoost.C3ov4fnH.js",
  "/delayed-auditory-feedback-online/static/levelLine.-1dfxXrT.js",
  "/delayed-auditory-feedback-online/static/linkNote.9jxi-j4B.js",
  "/delayed-auditory-feedback-online/static/loopbackText.BCaTe6GD.js",
  "/delayed-auditory-feedback-online/static/mark-64.5wJ1C_Bf.svg",
  "/delayed-auditory-feedback-online/static/menu.PyHOv9CV.js",
  "/delayed-auditory-feedback-online/static/ornament-dark.DaRMP0-U.svg",
  "/delayed-auditory-feedback-online/static/ornament-end-dark.BYwN5j_s.svg",
  "/delayed-auditory-feedback-online/static/ornament-end-light.BL0rwiXr.svg",
  "/delayed-auditory-feedback-online/static/ornament-light.DMFLdJ5Q.svg",
  "/delayed-auditory-feedback-online/static/pitchShifter.worklet-COmgQ4iI.js",
  "/delayed-auditory-feedback-online/static/platform.FdMH9oji.js",
  "/delayed-auditory-feedback-online/static/reading-aloud-dark.DV5w96fS.svg",
  "/delayed-auditory-feedback-online/static/reading-aloud-light.xAZIPlre.svg",
  "/delayed-auditory-feedback-online/static/returning.HE1VPZ_v.js",
  "/delayed-auditory-feedback-online/static/send-feedback-dark.D0bYH6a8.svg",
  "/delayed-auditory-feedback-online/static/send-feedback-light.47Nuo1IR.svg",
  "/delayed-auditory-feedback-online/static/sessionParts.D5WouYie.js",
  "/delayed-auditory-feedback-online/static/ui.PYQRD8Of.js",
  "/delayed-auditory-feedback-online/static/user-voice-dark.jLvYII5d.svg",
  "/delayed-auditory-feedback-online/static/user-voice-light.C7Hn4Et0.svg",
  "/delayed-auditory-feedback-online/static/visit.DvNAlCC1.js",
  "/delayed-auditory-feedback-online/static/who-uses-daf-dark.DKaPUDIB.svg",
  "/delayed-auditory-feedback-online/static/who-uses-daf-light.ayU5o65t.svg",
  "/delayed-auditory-feedback-online/static/with-a-child-dark.CRzeUlz0.svg",
  "/delayed-auditory-feedback-online/static/with-a-child-light.DdVHh9MS.svg",
  "/delayed-auditory-feedback-online/privacy/",
  "/delayed-auditory-feedback-online/terms/",
  "/delayed-auditory-feedback-online/research/",
  "/delayed-auditory-feedback-online/favicon/manifest.json",
  "/delayed-auditory-feedback-online/favicon/favicon.svg",
  "/delayed-auditory-feedback-online/favicon/favicon.ico",
  "/delayed-auditory-feedback-online/fonts/inter-latin-400-600.d8659634.woff2",
  "/delayed-auditory-feedback-online/fonts/source-serif-4-latin-600.fc8beea9.woff2"
];
const RELEASE = [
  "/delayed-auditory-feedback-online/static/404.astro_astro_type_script_index_0_lang.BW2SAJcQ.js",
  "/delayed-auditory-feedback-online/static/Changelog.astro_astro_type_script_index_0_lang.BsoirFhK.js",
  "/delayed-auditory-feedback-online/static/DAFControls.astro_astro_type_script_index_0_lang.CYsaItxG.js",
  "/delayed-auditory-feedback-online/static/Email.astro_astro_type_script_index_0_lang.YpGkU10B.js",
  "/delayed-auditory-feedback-online/static/FeedbackForm.astro_astro_type_script_index_0_lang.CcS4h_LT.js",
  "/delayed-auditory-feedback-online/static/InstallPwaButton.astro_astro_type_script_index_0_lang.BTJ3Yr3q.js",
  "/delayed-auditory-feedback-online/static/Layout.astro_astro_type_script_index_0_lang.DlrRMrTZ.js",
  "/delayed-auditory-feedback-online/static/RangeField.astro_astro_type_script_index_0_lang.CnxQLj3B.js",
  "/delayed-auditory-feedback-online/static/SiteHeader.astro_astro_type_script_index_0_lang.DXUpE7YC.js",
  "/delayed-auditory-feedback-online/static/advancedParts.Dv3vWslb.js",
  "/delayed-auditory-feedback-online/static/check-delay.LKdL15QH.js",
  "/delayed-auditory-feedback-online/static/choral-effect-dark.CHFvlyWl.svg",
  "/delayed-auditory-feedback-online/static/choral-effect-light.CnTtE3O6.svg",
  "/delayed-auditory-feedback-online/static/counts.CCIH9LPo.js",
  "/delayed-auditory-feedback-online/static/day-choral-effect-notes-dark.Bmazsze2.svg",
  "/delayed-auditory-feedback-online/static/day-choral-effect-notes-light.COEOOrd4.svg",
  "/delayed-auditory-feedback-online/static/day-choral-effect-woolly-hats-dark.64oDqLm_.svg",
  "/delayed-auditory-feedback-online/static/day-choral-effect-woolly-hats-light.BryVJBWQ.svg",
  "/delayed-auditory-feedback-online/static/day-hear-yourself-headphones-dark.4yq-3prr.svg",
  "/delayed-auditory-feedback-online/static/day-hear-yourself-headphones-light.CaHj9E4s.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-balloons-dark.Di_L2uFv.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-balloons-light.DqCKT_2q.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-bubbles-dark.MC59VsmE.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-bubbles-light.sLSkujI3.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-confetti-dark.SC2qBlVF.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-confetti-light.C9cd1Fck.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-balloons-dark.Bozmd1PP.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-balloons-light.DGBMBur3.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-bubbles-dark.CYTNmstI.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-bubbles-light.Cqs7TG6Q.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-confetti-dark.C9d355ch.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-confetti-light.Dt04cKcW.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-evergreen-dark.2T6Wgy9N.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-evergreen-light.BrjFljK2.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-headphones-dark.CnElzDA1.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-headphones-light.DoQnL44a.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-lights-dark.DHjcEYx4.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-lights-light.CCW6T6Vq.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-notes-dark.DmgHz2kb.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-notes-light.CEARdd8q.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-quieter-dark.C85XDQPP.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-quieter-light.BB7e-0MV.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-ribbon-dark.UgGmrXJy.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-ribbon-light.f7Dtv7gL.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-sea-green-dark.NG3hd70d.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-sea-green-light.HZmJ2hH-.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-tulip-dark.C5jU96pn.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-tulip-light.02mxK2zA.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-tulips-dark.BkWM8Nof.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-end-tulips-light.Qa-PwriQ.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-evergreen-dark.CIbOslYe.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-evergreen-light.D868vZ4E.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-headphones-dark.EdZX6Pe7.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-headphones-light.r4IWfJds.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-lights-dark.thutbCYX.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-lights-light.Cr1IlPUr.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-notes-dark.CILRAkMy.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-notes-light.CYoAHiog.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-quieter-dark.Bx8GC52q.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-quieter-light.DqnmK-3i.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-ribbon-dark.DCXJEXoW.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-ribbon-light.D_Bcvf3J.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-sea-green-dark.DALUc5Yl.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-sea-green-light.bREohh1A.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-tulip-dark.CMxXFamC.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-tulip-light.JoBhreSQ.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-tulips-dark.yo_DpQQR.svg",
  "/delayed-auditory-feedback-online/static/day-ornament-tulips-light.DJa6fBQ4.svg",
  "/delayed-auditory-feedback-online/static/day-reading-aloud-headphones-dark.BjKHqLeH.svg",
  "/delayed-auditory-feedback-online/static/day-reading-aloud-headphones-light.B1GE7db8.svg",
  "/delayed-auditory-feedback-online/static/day-reading-aloud-notes-dark.DgZeUmxh.svg",
  "/delayed-auditory-feedback-online/static/day-reading-aloud-notes-light.BsVEz9Nk.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-balloons-dark.B5oLgQGD.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-balloons-light.BaKZ-KWh.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-confetti-dark.CR6rVUSI.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-confetti-light.CtxgNQgf.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-notes-dark.ygc7Mi4U.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-notes-light.Dk6BNb2r.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-tulip-stem-dark.CU82j5ks.svg",
  "/delayed-auditory-feedback-online/static/day-send-feedback-tulip-stem-light.Csc-g1Ns.svg",
  "/delayed-auditory-feedback-online/static/day-user-voice-headphones-dark.COnF8ZE5.svg",
  "/delayed-auditory-feedback-online/static/day-user-voice-headphones-light.a62-tjfM.svg",
  "/delayed-auditory-feedback-online/static/day-user-voice-ribbon-dark.CfZTHilL.svg",
  "/delayed-auditory-feedback-online/static/day-user-voice-ribbon-light.Bs2fuf6P.svg",
  "/delayed-auditory-feedback-online/static/day-who-uses-daf-all-party-hats-dark.CPbC1KU1.svg",
  "/delayed-auditory-feedback-online/static/day-who-uses-daf-all-party-hats-light.B6v6rfTK.svg",
  "/delayed-auditory-feedback-online/static/day-who-uses-daf-ribbons-dark.Cl6gjte1.svg",
  "/delayed-auditory-feedback-online/static/day-who-uses-daf-ribbons-light.v50cfVp0.svg",
  "/delayed-auditory-feedback-online/static/day-who-uses-daf-tulip-dark.CmejhEru.svg",
  "/delayed-auditory-feedback-online/static/day-who-uses-daf-tulip-light.UdmivllP.svg",
  "/delayed-auditory-feedback-online/static/day-with-a-child-headphones-dark.DmNG0U6Y.svg",
  "/delayed-auditory-feedback-online/static/day-with-a-child-headphones-light.CNLPP8OX.svg",
  "/delayed-auditory-feedback-online/static/day-with-a-child-heart-dark.BBro28-c.svg",
  "/delayed-auditory-feedback-online/static/day-with-a-child-heart-light.B5nd__rO.svg",
  "/delayed-auditory-feedback-online/static/day-with-a-child-party-hats-dark.DNSXbr7W.svg",
  "/delayed-auditory-feedback-online/static/day-with-a-child-party-hats-light.B2giynqW.svg",
  "/delayed-auditory-feedback-online/static/days.C57c2x8k.js",
  "/delayed-auditory-feedback-online/static/feedback-loop-dark.CR6mr8jx.svg",
  "/delayed-auditory-feedback-online/static/feedback-loop-light.BJklYO0p.svg",
  "/delayed-auditory-feedback-online/static/guide.An94q0mG.js",
  "/delayed-auditory-feedback-online/static/hear-yourself-dark.DfimraJg.svg",
  "/delayed-auditory-feedback-online/static/hear-yourself-light.Ew8i2jsg.svg",
  "/delayed-auditory-feedback-online/static/heard.9Yzmg7li.js",
  "/delayed-auditory-feedback-online/static/help.DchpG_qX.js",
  "/delayed-auditory-feedback-online/static/homeDelay.DAQvjE7_.js",
  "/delayed-auditory-feedback-online/static/index.Del6aOWd.css",
  "/delayed-auditory-feedback-online/static/keptBoost.C3ov4fnH.js",
  "/delayed-auditory-feedback-online/static/levelLine.-1dfxXrT.js",
  "/delayed-auditory-feedback-online/static/line-bubbles-dark.ERtbYJAs.svg",
  "/delayed-auditory-feedback-online/static/line-bubbles-light.Dnvdkn3g.svg",
  "/delayed-auditory-feedback-online/static/line-bunting-dark.BMi6PTQa.svg",
  "/delayed-auditory-feedback-online/static/line-bunting-light.CEi_Xupz.svg",
  "/delayed-auditory-feedback-online/static/line-confetti-dark.CFmtogoe.svg",
  "/delayed-auditory-feedback-online/static/line-confetti-light.BmLT1Y3d.svg",
  "/delayed-auditory-feedback-online/static/line-curls-dark.6YfKaiyH.svg",
  "/delayed-auditory-feedback-online/static/line-curls-light.ofLuZlkU.svg",
  "/delayed-auditory-feedback-online/static/line-fireworks-dark.Dy0nkaom.svg",
  "/delayed-auditory-feedback-online/static/line-fireworks-light.DMJNqqVR.svg",
  "/delayed-auditory-feedback-online/static/line-garland-dark.CVva2GmS.svg",
  "/delayed-auditory-feedback-online/static/line-garland-light.CHneStC3.svg",
  "/delayed-auditory-feedback-online/static/line-lights-dark.5zVKF0IQ.svg",
  "/delayed-auditory-feedback-online/static/line-lights-light.dymBPRCl.svg",
  "/delayed-auditory-feedback-online/static/line-loud-to-soft-dark.Bw7xfqtr.svg",
  "/delayed-auditory-feedback-online/static/line-loud-to-soft-light.DYCzOklP.svg",
  "/delayed-auditory-feedback-online/static/line-notes-dark.CfNqy0Hy.svg",
  "/delayed-auditory-feedback-online/static/line-notes-light.D2Zp4Wa2.svg",
  "/delayed-auditory-feedback-online/static/line-paper-chain-dark.BOfJcSES.svg",
  "/delayed-auditory-feedback-online/static/line-paper-chain-light.BTVc_vWo.svg",
  "/delayed-auditory-feedback-online/static/line-ribbon-loops-dark.BNucgxC0.svg",
  "/delayed-auditory-feedback-online/static/line-ribbon-loops-light.Bw5YYZvJ.svg",
  "/delayed-auditory-feedback-online/static/line-ribbons-dark.BU4vdlfF.svg",
  "/delayed-auditory-feedback-online/static/line-ribbons-light.DAmozhkp.svg",
  "/delayed-auditory-feedback-online/static/line-sea-green-dark.B3sGvnbU.svg",
  "/delayed-auditory-feedback-online/static/line-sea-green-light.COokTrUF.svg",
  "/delayed-auditory-feedback-online/static/line-stars-dark.D9-oBx45.svg",
  "/delayed-auditory-feedback-online/static/line-stars-light.C6bR-xOc.svg",
  "/delayed-auditory-feedback-online/static/line-tulip-groups-dark.DJduz8rE.svg",
  "/delayed-auditory-feedback-online/static/line-tulip-groups-light.Cgkl7d5K.svg",
  "/delayed-auditory-feedback-online/static/line-tulips-dark.BQr82Zk1.svg",
  "/delayed-auditory-feedback-online/static/line-tulips-light.IoEYRmeH.svg",
  "/delayed-auditory-feedback-online/static/line-voice-bars-dark.8IDZmCjM.svg",
  "/delayed-auditory-feedback-online/static/line-voice-bars-light.DixZfRJW.svg",
  "/delayed-auditory-feedback-online/static/linkNote.9jxi-j4B.js",
  "/delayed-auditory-feedback-online/static/logo-balloons-dark.B6au4OhG.svg",
  "/delayed-auditory-feedback-online/static/logo-balloons-light.B7EopPuf.svg",
  "/delayed-auditory-feedback-online/static/logo-bauble-dark.B6ufcVPE.svg",
  "/delayed-auditory-feedback-online/static/logo-bauble-light.BRNQaAxm.svg",
  "/delayed-auditory-feedback-online/static/logo-candle-dark.DG490_kJ.svg",
  "/delayed-auditory-feedback-online/static/logo-candle-light.D_sXBRFR.svg",
  "/delayed-auditory-feedback-online/static/logo-firework-dark.B1mhBUAU.svg",
  "/delayed-auditory-feedback-online/static/logo-firework-light.C5LSKesI.svg",
  "/delayed-auditory-feedback-online/static/logo-headphones-dark.DXADlDtk.svg",
  "/delayed-auditory-feedback-online/static/logo-headphones-light.D1XONiij.svg",
  "/delayed-auditory-feedback-online/static/logo-lights-dark.b6iElOj6.svg",
  "/delayed-auditory-feedback-online/static/logo-lights-light.CP-z24KV.svg",
  "/delayed-auditory-feedback-online/static/logo-note-dark.DLusk4Kz.svg",
  "/delayed-auditory-feedback-online/static/logo-note-light.BjA6lHWf.svg",
  "/delayed-auditory-feedback-online/static/logo-notes-dark.DteD2hAp.svg",
  "/delayed-auditory-feedback-online/static/logo-notes-light.DRTWz_DO.svg",
  "/delayed-auditory-feedback-online/static/logo-party-hat-dark.BC2ujcba.svg",
  "/delayed-auditory-feedback-online/static/logo-party-hat-light.CUU2em8w.svg",
  "/delayed-auditory-feedback-online/static/logo-ribbon-dark.BROD0GeX.svg",
  "/delayed-auditory-feedback-online/static/logo-ribbon-light.bKUParmL.svg",
  "/delayed-auditory-feedback-online/static/logo-streamers-dark.DHLmzL9b.svg",
  "/delayed-auditory-feedback-online/static/logo-streamers-light.CskwVW_x.svg",
  "/delayed-auditory-feedback-online/static/logo-tulip-dark.CsMN-yiP.svg",
  "/delayed-auditory-feedback-online/static/logo-tulip-light.D4EfKaaL.svg",
  "/delayed-auditory-feedback-online/static/logo-two-bubbles-dark.BymQabYi.svg",
  "/delayed-auditory-feedback-online/static/logo-two-bubbles-light.BcCnnioi.svg",
  "/delayed-auditory-feedback-online/static/logo-voice-bars-dark.CLuEAylK.svg",
  "/delayed-auditory-feedback-online/static/logo-voice-bars-light.BIw6YFi8.svg",
  "/delayed-auditory-feedback-online/static/loopbackText.BCaTe6GD.js",
  "/delayed-auditory-feedback-online/static/mark-64.5wJ1C_Bf.svg",
  "/delayed-auditory-feedback-online/static/menu.PyHOv9CV.js",
  "/delayed-auditory-feedback-online/static/ornament-dark.DaRMP0-U.svg",
  "/delayed-auditory-feedback-online/static/ornament-end-dark.BYwN5j_s.svg",
  "/delayed-auditory-feedback-online/static/ornament-end-light.BL0rwiXr.svg",
  "/delayed-auditory-feedback-online/static/ornament-light.DMFLdJ5Q.svg",
  "/delayed-auditory-feedback-online/static/pitchShifter.worklet-COmgQ4iI.js",
  "/delayed-auditory-feedback-online/static/platform.FdMH9oji.js",
  "/delayed-auditory-feedback-online/static/reading-aloud-dark.DV5w96fS.svg",
  "/delayed-auditory-feedback-online/static/reading-aloud-light.xAZIPlre.svg",
  "/delayed-auditory-feedback-online/static/returning.HE1VPZ_v.js",
  "/delayed-auditory-feedback-online/static/send-feedback-dark.D0bYH6a8.svg",
  "/delayed-auditory-feedback-online/static/send-feedback-light.47Nuo1IR.svg",
  "/delayed-auditory-feedback-online/static/sessionParts.D5WouYie.js",
  "/delayed-auditory-feedback-online/static/ui.PYQRD8Of.js",
  "/delayed-auditory-feedback-online/static/user-voice-dark.jLvYII5d.svg",
  "/delayed-auditory-feedback-online/static/user-voice-light.C7Hn4Et0.svg",
  "/delayed-auditory-feedback-online/static/visit.DvNAlCC1.js",
  "/delayed-auditory-feedback-online/static/who-uses-daf-dark.DKaPUDIB.svg",
  "/delayed-auditory-feedback-online/static/who-uses-daf-light.ayU5o65t.svg",
  "/delayed-auditory-feedback-online/static/with-a-child-dark.CRzeUlz0.svg",
  "/delayed-auditory-feedback-online/static/with-a-child-light.DdVHh9MS.svg"
]; // every hashed file (/static/) of this release, precached or not
const SHELL_CACHE = `daf-shell-${VERSION}`;
const HASHED_CACHE = 'daf-immutable'; // the name the earlier workers used too
const RELEASE_KEY = `${BASE}daf-immutable-release.json`; // in HASHED_CACHE: the RELEASE of the worker activated last
const NAV_TIMEOUT_MS = 3000;

const isHashed = (path) => path.startsWith(`${BASE}static/`);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const [shell, hashed] = await Promise.all([caches.open(SHELL_CACHE), caches.open(HASHED_CACHE)]);
      try {
        await Promise.all(
          SHELL.map(async (url) => {
            if (isHashed(url) && (await hashed.match(url))) return; // unchanged since an earlier release
            // Hashed files may come from the HTTP cache (immutable); the rest is revalidated.
            const res = await fetch(url, { cache: isHashed(url) ? 'default' : 'no-cache' });
            if (!res.ok || res.redirected || res.type !== 'basic') throw new Error(`precache ${url}: ${res.status}`);
            await (isHashed(url) ? hashed : shell).put(url, res);
          }),
        );
      } catch (e) {
        await caches.delete(SHELL_CACHE); // no half shell left behind; the next visit tries again
        throw e;
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Also removes the caches of the workers before this design (daf-static-*, daf-runtime-*). Only names of
      // ours: on korayulusan.github.io the other projects share this storage.
      for (const name of await caches.keys()) {
        if (name.startsWith('daf-') && name !== SHELL_CACHE && name !== HASHED_CACHE) await caches.delete(name);
      }
      const hashed = await caches.open(HASHED_CACHE);
      const previous = await hashed
        .match(RELEASE_KEY)
        .then((r) => r?.json())
        .catch(() => undefined);
      // Without a record (the first worker of this design) nothing is dropped: the next release does it.
      if (Array.isArray(previous)) {
        const keep = new Set([...RELEASE, ...previous, RELEASE_KEY].map((u) => new URL(u, location.origin).href));
        for (const req of await hashed.keys()) if (!keep.has(req.url)) await hashed.delete(req);
      }
      await hashed.put(
        RELEASE_KEY,
        new Response(JSON.stringify(RELEASE), { headers: { 'Content-Type': 'application/json' } }),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith(`${BASE}api/`)) return;
  if (req.headers.has('range')) return; // media seeking needs real 206 answers
  if (req.mode === 'navigate') event.respondWith(page(event, url));
  else if (isHashed(url.pathname)) event.respondWith(hashedFile(event));
  else if (url.pathname !== BASE && SHELL.includes(url.pathname) && !url.search) {
    event.respondWith(caches.match(url.pathname, { cacheName: SHELL_CACHE }).then((hit) => hit ?? fetch(req)));
  }
});

// The page: network first (fresh after a release), the cached copy when offline, on a 5xx or after the timeout.
async function page(event, url) {
  const cache = await caches.open(SHELL_CACHE);
  // The answer isn't kept: after a release it is the next version's page, whose scripts this cache doesn't have (a
  // connection lost then left a dead page offline: red team, 28 Dec: N1). The next version's worker brings its own.
  const own = await cache.match(url.pathname);
  const network = fetch(event.request);
  try {
    // Slow: this page's own copy; without one (a page that isn't in SHELL) wait, not another page's (N5)
    const late = own && new Promise((resolve) => setTimeout(() => resolve(own), NAV_TIMEOUT_MS));
    const res = await (late ? Promise.race([network, late]) : network);
    if (res.status < 500) return res;
  } catch {
    /* offline */
  }
  return own ?? (await cache.match(BASE)) ?? network;
}

// Hashed files never change: cache first, kept across releases (see activate).
async function hashedFile(event) {
  const cache = await caches.open(HASHED_CACHE);
  const hit = await cache.match(event.request);
  if (hit) return hit;
  const res = await fetch(event.request);
  if (res.ok && res.type === 'basic') event.waitUntil(cache.put(event.request, res.clone()));
  return res;
}
