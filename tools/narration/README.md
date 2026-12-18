# Narration scripts

One text file per slide of the narrated deck, in Arabic with the scientific terms kept
in English. They are the transcripts the player shows and the text the narration is
spoken from.

Target audio path for each script: `derived/<deck>/slide-NN.wav`
(e.g. `derived/lecture-3-alkene/slide-01.wav`).

The deck player (`deck.html?d=<deck>`) enables the play button per slide as soon as that
slide's audio file exists at the path in `data/decks/<deck>.json`; until then it says
"Narration not generated yet" instead of pretending.

Speech generation runs through the platform's speech tool, which only the main agent can
call. Whoever has that access generates one clip per script file and commits the WAVs
next to the deck.
