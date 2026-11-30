# Class website (demo)

A simple gym accountability app. You take a photo at the gym, your friends check it, and the day counts. No workouts and no AI: friends are the proof check, a bit like BeReal.

## What is in the demo

- **Today**: your week drawn as a barbell. Each gym day your friends approve loads a plate, until you reach your weekly goal. Below it are your streak, your gym days this season and your place in the group. Post a gym photo (the camera opens on a phone), say where you are, and send it to your friends.
- **Review**: friends' gym photos. Tap **Approve** or **Not a gym**. A gym day counts after 2 friends approve it.
- **Board**: a one-year season where the most gym days wins, a stake for the winner (for example, the loser buys Chipotle), a group streak (everyone has to go each day) and the ranking. You can switch between friend groups.
- **Chat**: a group chat for each friend group. Check-ins show up in it.

Points: each counted gym day gives 10 points plus 2 for each day of your streak (up to +20).

On a phone the app fills the screen. On a laptop or projector it shows as a phone, with a short description beside it.

## Run it

Open `index.html` in a browser. To try it on a phone, serve the folder and open it there:

```
python -m http.server 8000
```

## Demo limits

- No server and no accounts. Everything is kept in this browser's local storage.
- The friends are simulated. After you post, two of them approve your photo within a few seconds, and they answer in the chat.
- The demo starts over each day. **Reset demo** at the bottom of the Board starts it over at any time.
- The fonts (Big Shoulders Display and Barlow) load from Google Fonts. Without internet the app still works with plain fonts.
