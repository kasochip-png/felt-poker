Y8 upload pack. y8.js is the only file that talks to Y8's SDK.
1. Kason makes the account and studio at developer.y8.com, then My Games > new game "FELT" gives a Game ID and App ID (SDK Initialization tab).
2. `sh publish/y8/make.sh APP_ID GAME_ID` writes felt-y8.zip with the real ids. FELT on Y8 is Game ID 310497, App ID 6b2e9e10f42f72da4fa2deac; the zip in this folder uses them.
3. Upload the pictures and the video (exact sizes Y8 asks for), then Request Review.
Tested with a stand-in SDK: breaks, rewarded ads (finished, closed early, none available), ad blocker, pause when the tab is hidden. Not yet tested with a real Y8 ad.
