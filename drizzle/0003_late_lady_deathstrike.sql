ALTER TABLE "orders" ADD COLUMN "is_under_review" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "original_price" integer;