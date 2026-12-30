CREATE TABLE "monsters" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"abilities" text[] NOT NULL,
	"appearance" text NOT NULL,
	"average_lifespan" double precision NOT NULL,
	"biography" text NOT NULL,
	"eating_habits" text[] NOT NULL,
	"estimated_population" double precision NOT NULL,
	"favorite_foods" text[] NOT NULL,
	"habitat" text,
	"home_origin" text NOT NULL,
	"image_url" text,
	"image_prompt" text,
	"notes" text,
	"offspring_survival_rate" double precision NOT NULL,
	"rarity" text NOT NULL,
	"reproduction_behavior" text NOT NULL,
	"reproductive_season" text,
	"safety_level" text NOT NULL,
	"similar_monsters" text[] NOT NULL,
	"size" text NOT NULL,
	"threat_level" double precision NOT NULL,
	"typical_behavior" text NOT NULL,
	"variations" text[] NOT NULL,
	"weaknesses" text[] NOT NULL,
	"countdown_timer" integer DEFAULT 0 NOT NULL,
	"dangerous_votes" integer DEFAULT 0 NOT NULL,
	"safe_votes" integer DEFAULT 0 NOT NULL,
	"generation_id" text
);
--> statement-breakpoint
CREATE TABLE "token_logs" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"prompt_tokens" integer NOT NULL,
	"completion_tokens" integer NOT NULL,
	"total_tokens" integer NOT NULL,
	"generation_id" text NOT NULL,
	"user_id" text DEFAULT 'unknown' NOT NULL,
	"generated_object" jsonb
);
--> statement-breakpoint
CREATE INDEX "monsters_safe_votes_idx" ON "monsters" USING btree ("safe_votes");