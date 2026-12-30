# Monster Research Incorporated

![Monster Example](/assets/mirthful-zephyrkin.png?height=300&width=300)

Monster Research Incorporated is a Next.js application that generates, displays, and ranks unique monsters using AI. This project was created as a submission for [LWJ Web Dev Challenge Hackathon 4: Monsters!](https://www.learnwithjason.dev/blog/web-dev-challenge-hackathon-monsters).

## Features

- AI-powered monster generation using OpenAI's GPT and DALL-E
- Real-time leaderboard and monster carousel
- User authentication with Clerk
- Neon Postgres database with Drizzle ORM
- Monster images stored in Vercel Blob, with a copy of every image in `backups/monster-images`
- Monster generation through a protected route (`/api/cron/generate-monster`)
- User voting system (authenticated users only)

![Dashboard](/assets/dashboard.png?height=600&width=800)

## Tech Stack

- **Frontend**: Next.js
- **Authentication**: Clerk
- **Hosting**: Vercel
- **AI Services**: OpenAI (GPT for text generation, DALL-E for image generation)
- **Database**: Neon Postgres with Drizzle ORM
- **File Storage**: Vercel Blob

## How It Works

1. **Monster Generation**:

   - OpenAI's GPT generates structured objects with monster parameters
   - These parameters are used to create an image generation prompt
   - DALL-E uses this prompt to generate a unique monster image

2. **Data Storage**:

   - Generated monsters and their metadata are stored in Neon Postgres
   - Monster images are stored in Vercel Blob
   - `backups/monster-images` holds a copy of each image, named by monster ID

3. **User Interface**:

   - The app displays a leaderboard and a carousel of generated monsters
   - A new monster is created by a `GET` request to `/api/cron/generate-monster` with the header `Authorization: Bearer $CRON_SECRET`. No schedule calls it at the moment

4. **User Interaction**:
   - Users must authenticate using Clerk to participate
   - Authenticated users can vote monsters up or down
   - Votes affect the monster's position on the leaderboard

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
   OPENAI_API_KEY=your_openai_api_key
   DATABASE_URL=your_neon_connection_string
   BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
   CRON_SECRET=a_random_secret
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
