// Starter catalogue: public-domain books from Project Gutenberg (gutenberg.org/ebooks/<id>).
// `opening` holds the first pages so the reader works offline. The full text loads live
// from Project Gutenberg through the Gutendex API when the app runs on a normal web host.

export const TOPICS = ['environment', 'animals', 'differences', 'friendship', 'science', 'adventure']

export const TOPIC_STYLE = {
  environment: { bg: '#3DDC97', ink: '#0B3B2A', shape: 'leaf' },
  animals: { bg: '#FFC93C', ink: '#4A2C00', shape: 'paw' },
  differences: { bg: '#FF8FB1', ink: '#4A0E25', shape: 'hands' },
  friendship: { bg: '#FF6B6B', ink: '#4A0B0B', shape: 'heart' },
  science: { bg: '#4CC9F0', ink: '#06304A', shape: 'atom' },
  adventure: { bg: '#7B5CFF', ink: '#FFFFFF', shape: 'compass' },
}

export const BOOKS = [
  {
    id: 113, title: 'The Secret Garden', author: 'Frances Hodgson Burnett', topic: 'environment', color: '#2BB673',
    hook: 'A lonely girl finds a locked garden that nobody has entered for ten years. As she brings it back to life, the garden starts to change her, and a sad boy hidden in the house too.',
    opening: [
      'When Mary Lennox was sent to Misselthwaite Manor to live with her uncle everybody said she was the most disagreeable-looking child ever seen. It was true, too. She had a little thin face and a little thin body, thin light hair and a sour expression.',
      'Her hair was yellow, and her face was yellow because she had been born in India and had always been ill in one way or another. Her father had held a position under the English Government and had always been busy and ill himself, and her mother had been a great beauty who cared only to go to parties and amuse herself with gay people.',
      'She had not wanted a little girl at all, and when Mary was born she handed her over to the care of an Ayah, who was made to understand that if she wished to please the Mem Sahib she must keep the child out of sight as much as possible.',
    ],
  },
  {
    id: 205, title: 'Walden', author: 'Henry David Thoreau', topic: 'environment', color: '#1F8A70',
    hook: 'A young man builds a small cabin by a pond and lives simply in the woods for two years. What do we really need to be happy? His answer might surprise you.',
    opening: [
      'When I wrote the following pages, or rather the bulk of them, I lived alone, in the woods, a mile from any neighbor, in a house which I had built myself, on the shore of Walden Pond, in Concord, Massachusetts, and earned my living by the labor of my hands only. I lived there two years and two months. At present I am a sojourner in civilized life again.',
      'I should not obtrude my affairs so much on the notice of my readers if very particular inquiries had not been made by my townsmen concerning my mode of life, which some would call impertinent, though they do not appear to me at all impertinent, but, considering the circumstances, very natural and pertinent.',
    ],
  },
  {
    id: 271, title: 'Black Beauty', author: 'Anna Sewell', topic: 'animals', color: '#3A3A5C',
    hook: 'A horse tells his own life story, from a happy meadow to hard city streets. Through his eyes you see how kindness, or cruelty, changes everything for an animal.',
    opening: [
      'The first place that I can well remember was a large pleasant meadow with a pond of clear water in it. Some shady trees leaned over the pond, and rushes and water-lilies grew at the deep end.',
      'Over the hedge on one side we looked into a ploughed field, and on the other we looked over a gate at our master\'s house, which stood by the roadside; at the top of the meadow was a grove of fir trees, and at the bottom a running brook overhung by a steep bank.',
      'Whilst I was young I lived upon my mother\'s milk, as I could not eat grass. In the daytime I ran by her side, and at night I lay down close by her. When it was hot we used to stand by the pond in the shade of the trees, and when it was cold we had a nice warm shed near the grove.',
    ],
  },
  {
    id: 236, title: 'The Jungle Book', author: 'Rudyard Kipling', topic: 'animals', color: '#E0861A',
    hook: 'A baby boy wanders into the jungle and is raised by wolves. A bear and a panther teach him the Law of the Jungle, but a tiger wants him gone.',
    opening: [
      'It was seven o\'clock of a very warm evening in the Seeonee hills when Father Wolf woke up from his day\'s rest, scratched himself, yawned, and spread out his paws one after the other to get rid of the sleepy feeling in their tips.',
      'Mother Wolf lay with her big gray nose dropped across her four tumbling, squealing cubs, and the moon shone into the mouth of the cave where they all lived.',
    ],
  },
  {
    id: 215, title: 'The Call of the Wild', author: 'Jack London', topic: 'animals', color: '#5B8DB8',
    hook: 'Buck is a big, comfortable family dog until he is stolen and sent north to pull sleds in the snow. To survive, he has to discover who he really is.',
    opening: [
      'Buck did not read the newspapers, or he would have known that trouble was brewing, not alone for himself, but for every tide-water dog, strong of muscle and with warm, long hair, from Puget Sound to San Diego.',
      'Because men, groping in the Arctic darkness, had found a yellow metal, and because steamship and transportation companies were booming the find, thousands of men were rushing into the Northland. These men wanted dogs, and the dogs they wanted were heavy dogs, with strong muscles by which to toil, and furry coats to protect them from the frost.',
    ],
  },
  {
    id: 1597, title: 'The Ugly Duckling (Andersen\'s Fairy Tales)', author: 'Hans Christian Andersen', topic: 'differences', color: '#F27BA6',
    hook: 'One duckling looks different from all the others, and everyone lets him know it. A story about being teased for who you are, and finding where you belong.',
    opening: [
      'It was lovely summer weather in the country, and the golden corn, the green oats, and the haystacks piled up in the meadows looked beautiful.',
      'In a sunny spot stood a pleasant old farm-house close by a deep river, and from the house down to the water side grew great burdock leaves, so high, that under the tallest of them a little child could stand upright. The spot was as wild as the centre of a thick wood. In this snug retreat sat a duck on her nest, waiting for her young brood to hatch.',
    ],
  },
  {
    id: 45, title: 'Anne of Green Gables', author: 'L. M. Montgomery', topic: 'differences', color: '#D9534F',
    hook: 'A talkative orphan with red hair arrives at a farm where they wanted a boy. Anne is different, loud and full of imagination, and slowly the whole village learns to love her.',
    opening: [
      'Mrs. Rachel Lynde lived just where the Avonlea main road dipped down into a little hollow, fringed with alders and ladies\' eardrops and traversed by a brook that had its source away back in the woods of the old Cuthbert place.',
      'It was reputed to be an intricate, headlong brook in its earlier course through those woods, with dark secrets of pool and cascade; but by the time it reached Lynde\'s Hollow it was a quiet, well-conducted little stream, for not even a brook could run past Mrs. Rachel Lynde\'s door without due regard for decency and decorum.',
    ],
  },
  {
    id: 1448, title: 'Heidi', author: 'Johanna Spyri', topic: 'friendship', color: '#E96D3A',
    hook: 'Heidi goes to live with her grumpy grandfather high in the Swiss mountains. Her friendship with a goat-herd boy and a girl in a wheelchair changes three lives.',
    opening: [
      'From the old and pleasantly situated village of Mayenfeld, a footpath winds through green and shady meadows to the foot of the mountains, which on this side look down from their stern and lofty heights upon the valley below.',
      'The land grows gradually wilder as the path ascends, and the climber has not gone far before he begins to inhale the fragrance of the short grass and sturdy mountain-plants, for the way is steep and leads directly up to the summits above.',
    ],
  },
  {
    id: 514, title: 'Little Women', author: 'Louisa May Alcott', topic: 'friendship', color: '#B5527E',
    hook: 'Four sisters with very different dreams grow up together while their father is away at war. They fight, forgive and always have each other\'s backs.',
    opening: [
      '"Christmas won\'t be Christmas without any presents," grumbled Jo, lying on the rug.',
      '"It\'s so dreadful to be poor!" sighed Meg, looking down at her old dress.',
      '"I don\'t think it\'s fair for some girls to have plenty of pretty things, and other girls nothing at all," added little Amy, with an injured sniff.',
      '"We\'ve got Father and Mother, and each other," said Beth contentedly from her corner.',
    ],
  },
  {
    id: 289, title: 'The Wind in the Willows', author: 'Kenneth Grahame', topic: 'friendship', color: '#6BA368',
    hook: 'Mole leaves his spring-cleaning and meets Ratty by the river. Together with wise Badger and silly, car-crazy Toad, they show what good friends do for each other.',
    opening: [
      'The Mole had been working very hard all the morning, spring-cleaning his little home. First with brooms, then with dusters; then on ladders and steps and chairs, with a brush and a pail of whitewash; till he had dust in his throat and eyes, and splashes of whitewash all over his black fur, and an aching back and weary arms.',
      'Spring was moving in the air above and in the earth below and around him, penetrating even his dark and lowly little house with its spirit of divine discontent and longing. It was small wonder, then, that he suddenly flung down his brush on the floor, said "Bother!" and "O blow!" and also "Hang spring-cleaning!" and bolted out of the house without even waiting to put on his coat.',
    ],
  },
  {
    id: 14474, title: 'The Chemical History of a Candle', author: 'Michael Faraday', topic: 'science', color: '#F4A259',
    hook: 'A famous scientist gives a talk for young people about one ordinary candle. Why does it burn? Where does the flame go? Science starts with simple questions.',
    opening: [
      'I purpose, in return for the honour you do us by coming to see what are our proceedings here, to bring before you, in the course of these lectures, the Chemical History of a Candle.',
      'There is not a law under which any part of this universe is governed which does not come into play, and is touched upon in these phenomena. There is no better, there is no more open door by which you can enter into the study of natural philosophy, than by considering the physical phenomena of a candle.',
    ],
  },
  {
    id: 164, title: 'Twenty Thousand Leagues Under the Sea', author: 'Jules Verne', topic: 'science', color: '#1D6FA3',
    hook: 'Ships are attacked by a mysterious sea monster. A scientist goes to hunt it and ends up a prisoner inside an incredible submarine, exploring the deep ocean.',
    opening: [
      'The year 1866 was signalised by a remarkable incident, a mysterious and puzzling phenomenon, which doubtless no one has yet forgotten.',
      'Not to mention rumours which agitated the maritime population and excited the public mind, even in the interior of continents, seafaring men were particularly excited. Merchants, common sailors, captains of vessels, skippers, both of Europe and America, naval officers of all countries, and the Governments of several States on the two continents, were deeply interested in the matter.',
    ],
  },
  {
    id: 120, title: 'Treasure Island', author: 'Robert Louis Stevenson', topic: 'adventure', color: '#C0392B',
    hook: 'Young Jim finds a pirate\'s map to buried gold. Soon he is at sea with a friendly cook named Long John Silver, who may not be a friend at all.',
    opening: [
      'Squire Trelawney, Dr. Livesey, and the rest of these gentlemen having asked me to write down the whole particulars about Treasure Island, from the beginning to the end, keeping nothing back but the bearings of the island, and that only because there is still treasure not yet lifted, I take up my pen in the year of grace 17__ and go back to the time when my father kept the Admiral Benbow inn and the brown old seaman with the sabre cut first took up his lodging under our roof.',
    ],
  },
  {
    id: 103, title: 'Around the World in Eighty Days', author: 'Jules Verne', topic: 'adventure', color: '#2E86AB',
    hook: 'A very exact English gentleman bets everything he owns that he can travel around the whole world in 80 days, by train, ship and even elephant.',
    opening: [
      'Mr. Phileas Fogg lived, in 1872, at No. 7, Saville Row, Burlington Gardens, the house in which Sheridan died in 1814. He was one of the most noticeable members of the Reform Club, though he seemed always to avoid attracting attention; an enigmatical personage, about whom little was known, except that he was a polished man of the world.',
    ],
  },
  {
    id: 11, title: 'Alice\'s Adventures in Wonderland', author: 'Lewis Carroll', topic: 'adventure', color: '#5D9CEC',
    hook: 'Alice follows a white rabbit down a hole and lands in a world where nothing makes sense. Cats grin, cards talk and tea parties never end.',
    opening: [
      'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversations?"',
      'So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.',
      'There was nothing so very remarkable in that; nor did Alice think it so very much out of the way to hear the Rabbit say to itself, "Oh dear! Oh dear! I shall be late!"',
    ],
  },
  {
    id: 16, title: 'Peter Pan', author: 'J. M. Barrie', topic: 'adventure', color: '#3BB273',
    hook: 'A boy who never grows up flies through the window and takes Wendy and her brothers to Neverland, with mermaids, lost boys and Captain Hook.',
    opening: [
      'All children, except one, grow up. They soon know that they will grow up, and the way Wendy knew was this. One day when she was two years old she was playing in a garden, and she plucked another flower and ran with it to her mother. I suppose she must have looked rather delightful, for Mrs. Darling put her hand to her heart and cried, "Oh, why can\'t you remain like this for ever!"',
      'This was all that passed between them on the subject, but henceforth Wendy knew that she must grow up. You always know after you are two. Two is the beginning of the end.',
    ],
  },
  {
    id: 2781, title: 'Just So Stories', author: 'Rudyard Kipling', topic: 'animals', color: '#C9A227',
    hook: 'How did the whale get its throat? How did the leopard get its spots? Funny made-up stories about how animals became the way they are.',
    opening: [
      'In the sea, once upon a time, O my Best Beloved, there was a Whale, and he ate fishes. He ate the starfish and the garfish, and the crab and the dab, and the plaice and the dace, and the skate and his mate, and the mackereel and the pickereel, and the really truly twirly-whirly eel. All the fishes he could find in all the sea he ate with his mouth, so!',
      'Till at last there was only one small fish left in all the sea, and he was a small \'Stute Fish, and he swam a little behind the Whale\'s right ear, so as to be out of harm\'s way.',
    ],
  },
  {
    id: 18857, title: 'A Journey to the Centre of the Earth', author: 'Jules Verne', topic: 'science', color: '#8E5A3C',
    hook: 'A professor finds a secret message in an old book and drags his nephew down a volcano to reach the centre of the Earth. Rocks, fossils and giant mushrooms await.',
    opening: [
      'On the 24th of May, 1863, my uncle, Professor Liedenbrock, rushed into his little house, No. 19 Königstrasse, one of the oldest streets in the oldest portion of the city of Hamburg.',
    ],
  },
]

// Live search for more free books (Gutendex = Project Gutenberg's open API).
export const GUTENDEX_TOPIC = {
  environment: 'nature', animals: 'animals', differences: 'prejudice', friendship: 'friendship', science: 'science', adventure: 'adventure',
}

export async function searchGutendex(topic) {
  const r = await fetch(`https://gutendex.com/books/?topic=${encodeURIComponent(GUTENDEX_TOPIC[topic])}&languages=en&sort=popular`)
  if (!r.ok) throw new Error('gutendex ' + r.status)
  const j = await r.json()
  return j.results.slice(0, 12).map((b) => ({
    id: b.id,
    title: b.title,
    author: (b.authors[0]?.name || 'Unknown').split(', ').reverse().join(' '),
    topic,
    color: TOPIC_STYLE[topic].bg,
    hook: (b.summaries?.[0] || b.subjects.slice(0, 3).join(' · ')).slice(0, 220),
    opening: [],
    textUrl: b.formats['text/plain; charset=us-ascii'] || b.formats['text/plain; charset=utf-8'] || b.formats['text/plain'],
  }))
}

// Open Library cover lookup (only used when the app runs on a normal host).
export async function openLibraryCover(title, author) {
  const r = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&limit=1&fields=cover_i`)
  const j = await r.json()
  const c = j.docs?.[0]?.cover_i
  return c ? `https://covers.openlibrary.org/b/id/${c}-M.jpg` : null
}

export async function loadFullText(book) {
  const url = book.textUrl || `https://www.gutenberg.org/cache/epub/${book.id}/pg${book.id}.txt`
  const r = await fetch(url)
  if (!r.ok) throw new Error('text ' + r.status)
  let txt = await r.text()
  const s = txt.search(/\*\*\* ?START OF/i)
  const e = txt.search(/\*\*\* ?END OF/i)
  if (s > -1) txt = txt.slice(txt.indexOf('\n', s) + 1, e > -1 ? e : undefined)
  return txt.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

// Split paragraphs into pages of roughly `size` characters.
export function paginate(paras, size = 520) {
  const pages = []
  let cur = []
  let len = 0
  for (const p of paras) {
    if (len + p.length > size && cur.length) { pages.push(cur); cur = []; len = 0 }
    if (p.length > size * 1.6) {
      const sentences = p.match(/[^.!?]+[.!?"'’”]*\s*/g) || [p]
      let chunk = ''
      for (const s of sentences) {
        if ((chunk + s).length > size && chunk) { pages.push([chunk.trim()]); chunk = '' }
        chunk += s
      }
      if (chunk) { cur = [chunk.trim()]; len = chunk.length }
      continue
    }
    cur.push(p); len += p.length
  }
  if (cur.length) pages.push(cur)
  return pages
}
