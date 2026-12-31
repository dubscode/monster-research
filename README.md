# Monster Research

![Monster Example](/assets/mirthful-zephyrkin.png?height=300&width=300)

Monster Research is a card game for two players, made for middle schoolers. Pick one of five monster decks, then play a friend with a 6-number code or play the computer. There is no sign-up and no chat.

The monsters were generated with AI for [LWJ Web Dev Challenge Hackathon 4: Monsters!](https://www.learnwithjason.dev/blog/web-dev-challenge-hackathon-monsters). The original gallery, votes and leaderboard are at `/monsters`.

## The game

- Each player starts with 20 hearts. The first one at 0 loses.
- You get 1 more energy every turn. Spend it to play monsters, up to 4 at a time.
- A monster rests for one turn, then it can attack once a turn.
- Candy beats Dream, Dream beats Cosmic, Cosmic beats Wild, Wild beats Storm, and Storm beats Candy. A monster does 1 extra damage to the type it beats.
- `/learn` is a practice match with tips.

## How it is built

- **`lib/game/`** holds the cards, the rules and the computer player. It has no framework code, so the same rules run in the browser, on the server and in the tests.
- **Matches against the computer** run in the browser. Nothing is stored.
- **Live matches** are rows in the `matches` table. The server checks every move, and each browser asks for news about once a second. `viewFor` in `lib/game/rules.ts` decides what a player may see. The other hand and both draw piles never leave the server.
- **Players** are a random ID in an httpOnly cookie. `/privacy` tells parents what is kept. A daily Vercel cron calls `/api/cleanup`, which deletes matches after 7 days.
- **Card art** is in `public/cards`. `backups/monster-images` holds the full-size copy of every monster.

To change a card, edit `lib/game/cards.ts` and run `pnpm test`. One test plays thousands of matches and fails when a deck wins too often.

The site uses Next.js, Neon Postgres with Drizzle ORM, Clerk for votes on `/monsters`, and Vercel for hosting and gallery images.

## Getting Started

To run this project locally, follow these steps:

1. Clone the repository:

   ```
   git clone https://github.com/yourusername/monster-research-inc.git
   cd monster-research-inc
   ```

2. Install dependencies (Node 24 and pnpm):

   ```
   pnpm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory and add the following variables:

   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key
   DATABASE_URL=your_neon_connection_string
   ```

   With access to the Vercel project, `vercel env pull .env.local` writes all of them.

4. Create the database tables:

   ```
   pnpm db:migrate
   ```

5. Start the development server:

   ```
   pnpm dev
   ```

6. Open `http://localhost:3000` in your browser to see the application.

## Contributing

This project was created for a hackathon, but we welcome contributions! If you have ideas for improvements or new features, feel free to:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Thanks to the organizers of [LWJ Web Dev Challenge Hackathon 4: Monsters!](https://www.learnwithjason.dev/blog/web-dev-challenge-hackathon-monsters)
- Shoutout to the amazing APIs and services that made this project possible:
  - OpenAI
  - Clerk
  - Neon
  - Vercel
  - Next.js
  - ChatGPT to help create better prompts
  - v0.dev for making the UI much easier and faster to create

## Contact

Daniel Wise - [Portfolio](https://www.danwise.dev) - hi@danwise.dev

Live Application: [https://monster-research.com](https://monster-research.com)

Project Link: [https://github.com/dubscode/monster-research](https://github.com/dubscode/monster-research)
