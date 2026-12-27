/* The user's Substack articles: the homepage's essays, and Letters on the dashboard. Add a new one at the top;
   its cover goes in public/essays/<slug>.jpg. */
export const SUB = 'https://elitethedev.substack.com/p/';
// where an essay opens: its own page on this site when it has one (`href`), otherwise its Substack post. Takes the
// essay or its slug; `full` gives an address that can be copied and shared.
export const essayUrl = (e, full) => { const x = typeof e === 'string' ? ESSAYS.find((y) => y.slug === e) : e; return x?.href ? (full ? location.origin : '') + x.href : SUB + (x?.slug || e); };

// newest first; `img` only where the post has its own cover (two use the Substack avatar, so they get a type card)
export const ESSAYS = [
  // written on the site, not on Substack (2026-12-26): opens at /shape-building; no cover yet, so it gets a type card
  { slug: 'shape-building', title: 'Shape building: how icons are really made', dek: 'See the pieces, add, then cut: seven icons built from circles and rectangles.', date: '26 Dec 2026', topic: 'Foundations', href: '/shape-building' },
  { slug: 'what-does-it-even-mean-to-be-a-designer', title: 'What does it even mean to be a designer anymore?', dek: 'AI is not replacing designers. But it is gradually changing what it means to be one.', date: '17 Oct 2026', topic: 'Craft', img: true },
  { slug: 'pixel-the-universal-unit-for-digital', title: 'Pixel: the universal unit for digital craft', dek: 'The common language of designers and engineers.', date: '2 Oct 2025', topic: 'Foundations', img: true },
  { slug: 'the-designers-dilemma-more-users', title: 'The designer’s dilemma: more users or better users?', dek: 'How the 80/20 rule reshapes growth, retention and design priorities.', date: '23 Sep 2025', topic: 'Product', img: true },
  { slug: 'no-caption', title: 'No caption', dek: 'Reminiscing on 2016, the year I found Photoshop.', date: '22 Sep 2025', topic: 'Notes' },
  { slug: 'binary-shape-operators-for-designers', title: 'Binary shape operators for designers', dek: 'The secret geometry behind your favourite icons: shape operators and pathfinders.', date: '11 Sep 2025', topic: 'Foundations', img: true, href: '/shape-operators' },
  { slug: 'what-everyday-object-teach-us-about', title: 'What everyday objects teach us about human behaviour', dek: 'Some of the best-designed things are the ones we use so often we hardly notice they exist.', date: '4 Sep 2025', topic: 'Behaviour' },
  { slug: 'the-death-of-struggle-if-ai-makes', title: 'The death of struggle: if AI makes everything easy, what’s the point?', dek: 'How effort shapes meaning in the age of automation.', date: '30 Jan 2025', topic: 'AI', img: true },
];
