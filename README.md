🎰 Lucky Spin

Lucky Spin is a small browser-based slot machine game I built as a personal web development project.

I wanted to create something simple but interactive that would let me practise JavaScript, HTML and CSS while also learning more about how a project can be structured and deployed as a live website.

## What I Built

The game features a classic three-reel slot machine with a retro arcade-style interface.

Some of the main features include:

* Three-reel slot machine
* Adjustable bet amount
* Spin button and interactive lever
* Different symbols with different payouts
* Jackpot and other winning combinations
* Credit and win displays
* Sound effects generated using the Web Audio API
* Credits saved between visits using `localStorage`
* Responsive layout for different screen sizes
* Keyboard-accessible controls
* Reduced-motion support

## How It Works

The game is built entirely with standard web technologies, so there is no framework or build process required.

When the player spins, JavaScript handles the game logic, including the reel results, bet calculation and payout.

The game also uses weighted symbol selection so that different symbols have different probabilities and payout values.

### Payouts

| Combination |  Payout |
| ----------- | ------: |
| 7️⃣ 7️⃣ 7️⃣ | 50× bet |
| 💎 💎 💎    | 20× bet |
| 🔔 🔔 🔔    | 15× bet |
| ⭐ ⭐ ⭐       | 10× bet |
| 🍀 🍀 🍀    |  8× bet |
| 🍋 🍋 🍋    |  5× bet |
| 🍒 🍒 🍒    |  4× bet |
| 🍒 🍒 ·     |  2× bet |

The full payout table is also available inside the game.

## Technologies

* HTML5
* CSS3
* JavaScript
* Web Audio API
* Browser `localStorage`
* GitHub
* GitHub Pages

## Running It Locally

There are no dependencies or build tools required.

You can simply download or clone the repository and open:

```text
index.html
```

in a browser.

## What I Learned

This project gave me practical experience with several areas of front-end development.

In particular, I worked with:

* JavaScript game logic
* DOM manipulation
* Event handling
* Managing application state
* CSS animations and responsive layouts
* Browser APIs
* Saving data with `localStorage`
* Creating interactive UI elements
* Testing and debugging in the browser
* Publishing a project through GitHub Pages

## Future Improvements

There are still several things I would like to improve as I continue developing the project:

* Improve the reel animations
* Add more game modes
* Improve the mobile experience
* Add additional visual effects
* Expand the sound design
* Add more advanced game statistics
* Continue improving the overall UI

## About the Project

This is a personal portfolio project created to practise web development and build something that could be played directly in a browser.
It is intentionally a simple project rather than a real gambling application and uses **play credits only**.

## License

MIT License
