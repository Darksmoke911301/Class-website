# BeFit: solution demo

**Live demo:** https://darksmoke911301.github.io/Class-website/

BeFit is a gym accountability app for friends. You take a photo at the gym, two friends check it, and the day counts. No workouts and no AI: friends are the proof check.

This is the solution demo for Entrepreneurship II, Unit 2 (IDEA → DEMO), Option C: digital app mockup.

## How to use the demo

- **On a laptop or projector**, the app shows as a phone. Beside it is the presentation guide: a clickable walkthrough with labels for each screen, the customer problem, the key features, how BeFit solves the problem, and what we still need to test.
- **On a phone**, the app fills the screen. Use this for solution interviews.

## Screens

1. **Welcome**: what BeFit does, in three steps.
2. **Set up**: pick a weekly goal and join friend groups.
3. **Today**: the last 7 days drawn as a barbell. Each gym day your friends approve loads a plate.
4. **Post proof**: take a photo at the gym and say where you are.
5. **Friends check it**: two friends approve the photo, then the day counts and points are added.
6. **Review**: check friends' photos and approve them, or mark them as not a gym.
7. **Board**: the season challenge (most gym days wins), the stake, the group streak and the ranking.
8. **Chat**: a chat for each friend group.

Points: each approved gym day gives 10 points plus 2 for each day in your streak (up to +20).

## Demo limits

- No server and no accounts. Everything is kept in this browser's local storage.
- The friends are simulated. After you post, two of them approve your photo within a few seconds, and they answer in the chat.
- The demo starts over each day. **Reset demo** at the bottom of the Board starts it over at any time.
- The fonts load from Google Fonts. Without internet the app still works with plain fonts.

## Run it locally

Open `index.html` in a browser, or serve the folder: `python -m http.server 8000`.
