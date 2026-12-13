Build a mobile-first web app called "Swipe to Read".

Goal: turn scrolling into reading. Young people swipe through short book cards instead of social media, find books on topics they care about, read them for free, then meet in groups to share what they learned.

Core features:
1. Swipe feed: full-screen cards, one book per card (cover, title, author, topic tag, a 2-3 sentence hook). Swipe right to save, left to skip, up to start reading.
2. Topics: environment, animals, respecting differences, friendship, science, adventure. The user picks topics at first launch, and the feed mixes them.
3. Free, legal books only: pull public-domain and openly licensed books from the Project Gutenberg (Gutendex API) and Open Library APIs. No pirated or cracked content.
4. Reader: clean in-app reader with progress saved per book.
5. Match by mood: when two users save the same book or topic, show "You and 3 others are reading this", so they find something to talk about.
6. Reading circles: small group rooms per book where each member posts what they learned and their opinion. A guide (youth worker or volunteer) role can pin answers and clear up questions.
7. Friendly challenge: points for pages read and for sharing a takeaway, a weekly group leaderboard, and badges. No ads and no endless feed: the feed shows a "time to read" card after 10 swipes.
8. Languages: English, German and Arabic interface.
9. Playful, interactive animations made for children: a bouncy card swipe, a confetti burst and a happy character when two readers match on the same book, stars that fly into the points counter, and a page-turn effect in the reader. Bright, friendly colours and big rounded buttons, so it feels like their world, not an adult app. Keep animations short and smooth, and respect the device setting for reduced motion.

Tech: React (Vite) + Tailwind, Supabase for auth, saved books, circles and points. Keep it simple, fast and runnable locally with one command. Include a README with setup steps.
