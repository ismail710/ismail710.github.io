// Tin Bot Arena: the quiz questions. The first option is the right one; the page mixes them. The last text is a short fact that is shown
// once the question is answered. art: a painting from Qissat lmaghreb, the story of Morocco in this portfolio.
// The facts about Morocco were looked up in December 2026. Where sources disagree, the question says so or leaves it out.

const q = (ask, options, fact, art = '') => ({ ask, options, fact, art });

export const QUIZ = {
  software: [
    q('What is git bisect for?', ['Finding the commit with the bug', 'Splitting one big commit in two', 'Merging two branches'], 'It halves the list of commits each time, like a binary search.'),
    q('In JavaScript, 0.1 + 0.2 === 0.3 gives', ['false', 'true', 'an error'], 'Binary numbers can\'t hold 0.1 exactly. The sum is 0.30000000000000004.'),
    q('A server answers with status 429. What does it mean?', ['Too many requests', 'Page not found', 'Please log in'], 'Wait a little and try again, a bit longer each time.'),
    q('Which one is first in, first out?', ['A queue', 'A stack', 'A tree'], 'A stack gives back the last thing you put in.'),
    q('Two threads wait for each other\'s lock, forever. That is a', ['deadlock', 'race condition', 'memory leak'], 'Taking the locks in the same order everywhere avoids it.'),
    q('What keeps SQL injection out?', ['Queries with parameters', 'Longer passwords', 'A faster database'], 'The input stays data and never becomes part of the command.'),
    q('How should a site store passwords?', ['Hashed, with a salt', 'Encrypted, with one key', 'As plain text'], 'Slow hashes such as Argon2 and bcrypt are made for this.'),
    q('Sending the same request twice changes nothing more. It is', ['idempotent', 'asynchronous', 'stateless'], 'In HTTP, PUT and DELETE are meant to work this way.'),
    q('Binary search in a million sorted items: about how many steps?', ['20', '1,000', '500,000'], 'Every step halves what is left, and 2 to the power of 20 is about a million.'),
    q('What does a container share with its host, unlike a virtual machine?', ['The kernel', 'All its files', 'Its passwords'], 'That is why containers start in seconds and stay small.'),
    q('What does an extra database index cost?', ['Slower writes', 'Slower reads', 'Lost data'], 'Reads get faster, but every write has to update the index too.'),
    q('What is technical debt?', ['Shortcuts you pay for later', 'The bill for the servers', 'Bugs that your customers find'], 'Like a loan, it can be worth it if you pay it back.'),
    q('What does continuous integration do?', ['Builds and tests every change', 'Keeps the server awake', 'Writes the documentation'], 'Problems show up minutes after a change instead of weeks.'),
    q('What does DNS do?', ['Turns names into addresses', 'Encrypts the pages you visit', 'Compresses images'], 'It finds the server behind a domain name.'),
    q('Which git command puts your changes aside without a commit?', ['git stash', 'git reset --hard', 'git fetch'], 'git stash pop brings them back. reset --hard throws them away.'),
    q('Same code, and the test passes, fails, then passes again. It is', ['flaky', 'deprecated', 'recursive'], 'Timing, test order and the network are the usual reasons.'),
    q('A hash map grows ten times bigger. Finding one key now takes', ['about the same time', 'ten times longer', 'a hundred times longer'], 'That is O(1) on average. Searching a plain list is O(n).'),
    q('What is a race condition?', ['The result depends on timing', 'Two teams build the same thing', 'Code that is too fast to test'], 'It often stays hidden until the system gets busy.'),
  ],
  ai: [
    q('What does RAG give a language model?', ['Documents that fit the question', 'More memory on the graphics card', 'A second model that votes'], 'It looks things up first, then answers from what it found.'),
    q('What is an embedding?', ['Numbers that hold a meaning', 'A picture hidden inside a text', 'A hidden password'], 'Texts with a similar meaning get numbers that lie close together.'),
    q('Great on the training data, poor on new data. That is', ['overfitting', 'underfitting', 'fine-tuning'], 'The model learned the examples by heart instead of the rule.'),
    q('1 in 100 patients is ill. A model always says "healthy". Its accuracy is', ['99%', '50%', '1%'], 'And it finds nobody who is ill. That is why recall matters.'),
    q('What is a token?', ['A small piece of text', 'One complete sentence', 'A question to the model'], 'Often part of a word. In English it is about four characters.'),
    q('What does temperature 0 do?', ['Picks the most likely next token', 'Lets the graphics card cool down', 'Makes the answers more creative'], 'Higher values leave more to chance, so answers vary more.'),
    q('A model says something false with full confidence. That is a', ['hallucination', 'checkpoint', 'hyperparameter'], 'Asking for sources, and checking them, helps.'),
    q('What does fine-tuning change?', ['The weights of the model', 'Only the words of the prompt', 'The question of the user'], 'RAG leaves the model as it is and changes what it reads.'),
    q('How do you compare two embeddings?', ['Cosine similarity', 'Alphabetical order', 'File size'], 'It looks at the angle between them, not at their length.'),
    q('Why keep a test set apart?', ['To measure on unseen data', 'To save space on the disk', 'To make the training faster'], 'Once you tune on it, it stops telling the truth.'),
    q('What is prompt injection?', ['Text that hijacks the instructions', 'A shortcut for typing long prompts', 'A way to give a model more memory'], 'Treat text from outside as data, never as orders.'),
    q('What does attention do in a transformer?', ['Weighs how tokens relate', 'Keeps the server from sleeping', 'Removes rare words'], 'It comes from a 2017 paper called "Attention Is All You Need".'),
    q('Why cut documents into chunks for RAG?', ['To find the passage that matters', 'To make the pages nicer to look at', 'To count the pages'], 'Too big hides the answer, too small loses the context.'),
    q('What does quantization do to a model?', ['Stores weights with fewer bits', 'Adds more layers to the network', 'Translates its answers'], 'It gets smaller and faster, and loses a little accuracy.'),
    q('Which way does gradient descent go?', ['Down, to a smaller error', 'Up, to a bigger error', 'Always in the same direction'], 'The learning rate says how big each step is.'),
    q('"Of all the real spam, how much did we catch?" That is', ['recall', 'precision', 'latency'], 'Precision asks how much of what we caught was really spam.'),
    q('What is the context window?', ['How much text fits in at once', 'The app in which you chat with it', 'The time it takes to train'], 'The model does not see anything that falls outside it.'),
    q('What does LoRA train?', ['A few small extra weights', 'The whole model once again', 'Only the test set'], 'The big model stays frozen, so fine-tuning needs far less memory.'),
  ],
  morocco: [
    q('Which city is called the Blue Pearl?', ['Chefchaouen', 'Ouarzazate', 'Essaouira'], 'Its old town in the Rif mountains is painted in shades of blue.'),
    q('What is the capital of Morocco?', ['Rabat', 'Casablanca', 'Marrakesh'], 'Casablanca is the biggest city, Rabat is the capital.'),
    q('Tradition says Fatima al-Fihri founded it in Fes in 859. What is it?', ['Al-Qarawiyyin', 'The Hassan Tower', 'Volubilis'], 'Many call it the oldest university that is still open.', '03-idrisids'),
    q('What are the hand-cut tiles on Moroccan fountains and walls called?', ['Zellige', 'Tadelakt', 'Tifinagh'], 'Tadelakt is a polished plaster, Tifinagh is the Amazigh alphabet.', '06-marinids'),
    q('The highest mountain of North Africa is in the Atlas. Which one is it?', ['Toubkal', 'Kilimanjaro', 'Etna'], 'It is 4,167 metres high and stands south of Marrakesh.', '05-almohads'),
    q('What does "bzzaf" mean in Darija?', ['A lot', 'See you later', 'Be careful'], 'Shukran bzzaf means thank you very much.'),
    q('What does "safi" mean in Darija?', ['That\'s it, enough', 'Good morning', 'How much does it cost?'], 'Safi is also a city on the Atlantic coast.'),
    q('Who left Tangier in 1325 and travelled as far as China?', ['Ibn Battuta', 'Ibn Khaldun', 'Marco Polo'], 'The book of his travels, the Rihla, was written down in 1355.', '02-islam'),
    q('Which dynasty founded Marrakesh, around 1070?', ['The Almoravids', 'The Saadians', 'The Marinids'], 'It became the capital of their empire.', '04-almoravids'),
    q('Who built the Koutoubia in Marrakesh and the Hassan Tower in Rabat?', ['The Almohads', 'The Idrisids', 'The Alawites'], 'The Hassan Tower was never finished. It stops at 44 metres.', '13-heritage'),
    q('What is Gnawa?', ['Music, with guembri and qraqeb', 'A spice mix for tagine and fish', 'A kind of carpet from the Atlas'], 'UNESCO put it on its heritage list in 2019.'),
    q('How does a tbourida end?', ['All riders fire at the same moment', 'The riders swap horses at full speed', 'The horses jump over a fire'], 'UNESCO put this horse show on its heritage list in 2021.', '09-europe'),
    q('What is Aït Benhaddou?', ['A village built of earth', 'A royal palace near the sea', 'A dish with prunes'], 'It has been a World Heritage site since 1987, and a set for many films.'),
    q('What is in the middle of a riad?', ['A garden or courtyard', 'A gate of the old city', 'A stable for camels'], 'The word comes from the Arabic for garden.', '06-marinids'),
    q('Which dish do many families share on Fridays?', ['Couscous', 'Harira', 'Pastilla'], 'Harira is the soup of Ramadan, pastilla a pie for celebrations.'),
    q('Why is mint tea poured from high above the glass?', ['To make foam on top', 'To keep the teapot clean', 'To catch the mint'], 'A good glass of tea wears a small crown of foam.'),
    q('In 2022, Morocco was the first African team to', ['reach a World Cup semi-final', 'play in a World Cup final', 'host a World Cup on its own'], 'On the way, the Atlas Lions beat Spain and Portugal.'),
    q('With which countries does Morocco host the 2030 World Cup?', ['Spain and Portugal', 'France and Italy', 'Egypt and Tunisia'], 'For the first time, Africa and Europe host it together.'),
    q('When did Morocco become independent?', ['1956', '1912', '1945'], 'The French and Spanish protectorates had begun in 1912.', '11-independence'),
    q('Which battle of 1578 is called the Battle of the Three Kings?', ['Wadi al-Makhazin', 'Las Navas de Tolosa', 'Annual'], 'The Saadians won it against Portugal, near Ksar el-Kebir.', '07-saadians'),
    q('Which alphabet is made for the Amazigh language?', ['Tifinagh', 'Cyrillic', 'Kufic'], 'Amazigh has been an official language, next to Arabic, since 2011.', '01-amazigh'),
    q('What is Yennayer?', ['The Amazigh New Year', 'A dance for the harvest', 'A wedding soup'], 'Since 2024 it is a public holiday in Morocco, on 14 January.'),
    q('Which Roman city lies in ruins near Meknes?', ['Volubilis', 'Leptis Magna', 'Pompeii'], 'You can still see its mosaics and the Arch of Caracalla.', '01-amazigh'),
    q('Which city did Sultan Moulay Ismail make his capital?', ['Meknes', 'Tangier', 'Agadir'], 'He ruled from 1672 to 1727 and gave it huge walls and gates.', '08-alawites'),
    q('Storytellers on Jemaa el-Fna draw a halqa. What is that?', ['A circle of listeners', 'A picture in the sand', 'A bucket of water'], 'The life of this square in Marrakesh is on UNESCO\'s heritage list.', '13-heritage'),
    q('What is on the Moroccan flag?', ['A green star on red', 'A red star on green', 'A white moon on red'], 'The star has five points and has been there since 1915.'),
    q('Where does argan oil come from?', ['The nuts of a Moroccan tree', 'The petals of a flower of the Rif', 'Olives from Meknes'], 'The argan tree grows almost only in the southwest of Morocco.'),
    q('What is a djellaba?', ['A long robe with a hood', 'A pair of leather slippers', 'A copper teapot'], 'The leather slippers are called balgha.'),
  ],
};
export const TOPIC = { software: 'Software', ai: 'AI', morocco: 'Morocco' };

// The scene of a question: three doors with Moroccan arches. Your robot walks to one. Behind the wrong doors there is a cat.
const spot = i => 13 / 3 * (i + .5);
export const closed = () => ({ k: 'doors', ms: 200, x: 6.5, doors: [0, 1, 2].map(() => ({ open: 0, cat: false })) });
export function visit(from, i, right) {
  const doors = from.doors.map(d => ({ ...d })), to = spot(i), n = Math.max(1, Math.round(Math.abs(to - from.x) / .9)), frames = [{ ...from, right: undefined, jump: false, off: false, joy: false }];
  for (let k = 1; k <= n; k++) frames.push({ k: 'doors', ms: 125, x: from.x + (to - from.x) * k / n, doors, step: true });
  const open = doors.map((d, k) => k === i ? { open: 1, cat: false, right } : d); frames.push({ k: 'doors', ms: 460, x: to, doors: open, creak: true });
  if (right) for (let k = 0; k < 5; k++) frames.push({ k: 'doors', ms: 230, x: to, doors: open, joy: true });
  else { frames.push({ k: 'doors', ms: 380, x: to, doors: open, jump: i, off: true }); frames.push({ k: 'doors', ms: 300, x: to, doors: open.map((d, k) => k === i ? { ...d, cat: true } : d), off: true }); }
  return frames;
}
