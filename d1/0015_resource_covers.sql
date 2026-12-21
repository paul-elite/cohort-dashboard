-- Resource covers (2026-12-20, the user: "lets have our resource in design tales dashboard like this [the Azusa invite
-- card] ... each one should be templatized with the differences in their cover controlled"). Every resource is drawn
-- from one card template; these columns are the only things that change between covers. Empty = the kind's default.
ALTER TABLE resources ADD COLUMN cover_bg TEXT NOT NULL DEFAULT '';
ALTER TABLE resources ADD COLUMN cover_ink TEXT NOT NULL DEFAULT '';
ALTER TABLE resources ADD COLUMN cover_accent TEXT NOT NULL DEFAULT '';
ALTER TABLE resources ADD COLUMN cover_pattern TEXT NOT NULL DEFAULT '';
ALTER TABLE resources ADD COLUMN cover_kicker TEXT NOT NULL DEFAULT '';
-- the back of the card: one or two sentences on what it is
ALTER TABLE resources ADD COLUMN blurb TEXT NOT NULL DEFAULT '';
