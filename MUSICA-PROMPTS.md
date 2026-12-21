# Fúria Arcana — Prompts de música

Um prompt para cada música que o jogo sabe tocar. Tom e velocidade (BPM) seguem a trilha gerada que já existe no jogo.
Os prompts estão em inglês porque os geradores (Suno, Udio e parecidos) costumam entender melhor.

## Como usar
1. Ligue a opção **Instrumental** e cole o prompt no campo de **estilo**.
2. Se houver um campo de exclusão ("Exclude styles"), cole: `lyrics, pop vocals, EDM, dubstep, synthwave, lofi, electric guitar, trap drums`
3. Gere algumas versões e escolha a que **cansa menos**: ela vai tocar em loop por muito tempo.
4. Corte o silêncio do começo e do fim (no Audacity, por exemplo), para o loop emendar. De 2 a 3 minutos está bom.
5. Salve em `app/public/musica/` com o nome indicado. O que faltar continua com a trilha gerada.

**A cara do jogo:** instrumentos de madeira, corda e couro, com som antigo e feito à mão, como a gravura do visual. Por isso quase todos os prompts repetem `handmade medieval dark fantasy`.

**Temas que voltam:** a luta de cada região é o tema dela acelerado. Se o gerador tiver "Cover" ou aceitar áudio de referência, use a música da região como base da música do chefe. O caso mais importante é o Reflexo, que deve nascer da música do **Brejo**, onde tudo começou.

**Direitos:** confira a licença do seu plano antes de distribuir o jogo. Em muitos geradores, o plano grátis não permite uso comercial.

---

## 1. Comece por estas

### Menu principal — `menu.mp3`
```
Handmade medieval dark fantasy main theme, instrumental, D minor, 64 BPM. Solo harp plays a simple memorable melody over a low wordless choir and a hurdy-gurdy drone, distant wind. Ancient, mysterious, a little sad, with a hint of hope. Slow and spacious, no drums. Seamless loop, no fade out.
```

### Brejo Pegajoso — `brejo.mp3`
```
Handmade medieval dark fantasy exploration music, instrumental, D dorian, 84 BPM. Wooden flute plays a clear, memorable, curious melody over plucked lute, soft strings and a round frame drum. Misty swamp, mushrooms, start of a journey. Playful but slightly eerie. Light arrangement, seamless loop, no fade out.
```

### Matriarca do Lodo — `chefeBrejo.mp3`
```
Medieval dark fantasy boss battle, instrumental, D dorian, 132 BPM. Fast wild wooden flute over galloping low strings, heavy taiko and frame drums, growling low brass. A giant slime queen in a swamp: bouncy, sticky, dangerous. Constant energy from the first second, seamless loop, no fade out.
```

### O Seu Reflexo, chefe final — `chefeReflexo.mp3`
```
Final boss battle, dark fantasy, instrumental, D dorian, 158 BPM. A simple folk flute melody now played by cold glass bells and glass harmonica, mirrored and echoed by a wordless choir. Relentless war drums, racing staccato strings. Fighting your own giant reflection: tragic, intense, uncanny. Seamless loop, no fade out.
```

### Abertura e cena final — `cataclisma.mp3`
O jogo usa esta mesma música na abertura da Aventura e na cena do Cataclisma Radiante Estelar.
```
Cinematic dark fantasy cutscene music, instrumental, D minor, 60 BPM. Starts with quiet bells and a lone noble horn, then a slow wordless choir and deep strings grow into a vast, sacred, cosmic climax. A forgotten king of magic helps his student. Awe, sacrifice, hope. Sparse deep drums, no fade out.
```

---

## 2. Aventura: regiões e chefes

### Bosque dos Fogos-Fátuos — `bosque.mp3`
```
Handmade medieval dark fantasy ambient exploration, instrumental, E dorian, 76 BPM. Small bells and music box over soft wordless choir, warm drone and gentle wind. Dark forest at night with floating spirit lights and fireflies. Magical, hushed, a bit dangerous. Very sparse percussion, seamless loop, no fade out.
```

### Guardião do Bosque — `chefeBosque.mp3`
```
Dark fantasy boss battle, instrumental, E dorian, 124 BPM. Ringing bells carry the melody over low brass, galloping strings, deep war drums and wooden percussion like cracking roots. An ancient deer-masked forest spirit with lanterns in its antlers. Majestic, sacred, angry. Seamless loop, no fade out.
```

### Ruínas dos Diabretes — `ruinas.mp3`
```
Handmade dark fantasy exploration, instrumental, E phrygian dominant, 96 BPM. Plucked oud and a muted horn over strings and a light marching drum. Broken red sandstone temple, burning braziers, falling ash, mischievous imps. Hot, sly, suspicious. Seamless loop, no fade out.
```

### Senhor das Brasas — `chefeRuinas.mp3`
```
Dark fantasy boss battle, instrumental, E phrygian dominant, 140 BPM. Blazing brass melody, galloping strings, fast oud runs, pounding war drums and metal hits. A proud demon lord of embers diving from the sky in a ring of fire. Fierce, arrogant, explosive. Seamless loop, no fade out.
```

### Pedreira dos Brutos — `pedreira.mp3`
```
Handmade dark fantasy exploration, instrumental, D minor pentatonic, 88 BPM. Heavy low brass, a rough horn melody, plucked strings, big skin drums and stone-and-chisel percussion like a work song. Giant quarry with rolling boulders and brutish workers. Heavy, dusty, stubborn. Seamless loop, no fade out.
```

### Gromak, o Quebra-Montes — `chefePedreira.mp3`
```
Dark fantasy boss battle, instrumental, D minor pentatonic, 136 BPM. Massive tribal drums, stomping low brass, bold horn melody, stone impacts on the beat, galloping bass strings. A mountain-breaking brute charging through pillars. Brutal, simple, powerful. Seamless loop, no fade out.
```

### Campos de Cinza — `cinzas.mp3`
```
Handmade dark fantasy ambient exploration, instrumental, A minor, 70 BPM. Lonely harp melody over a mourning wordless choir, low drone and dry wind. Burned farmland, broken windmills, scarecrows, rivers of lava. Desolate, tender, grieving. Almost no drums, seamless loop, no fade out.
```

### Pírea, a Fênix das Cinzas — `chefeCinzas.mp3`
```
Dark fantasy boss battle, instrumental, A minor, 148 BPM. Soaring brass melody over rushing strings, fast harp glissandos, wordless choir and war drums. A burning phoenix that dies and is reborn from ash. Fiery, graceful, tragic and heroic at once. Seamless loop, no fade out.
```

### Cemitério Espectral — `cemiterio.mp3`
```
Gothic dark fantasy ambient exploration, instrumental, B minor, 66 BPM. Glass harmonica and distant church bells over a ghostly wordless choir and low drone, cold wind. Foggy graveyard, lanterns, ruined chapels, lost souls. Haunting, sorrowful, beautiful. Very sparse percussion, seamless loop, no fade out.
```

### Isolda, a Noiva do Véu — `chefeCemiterio.mp3`
```
Gothic boss battle waltz, instrumental, B harmonic minor, 6/8 time, 138 BPM. A twisted wedding waltz: glass harmonica and music box melody, racing violins, church organ, wedding bells, wordless choir, pounding drums. A ghost bride dancing in her veil. Elegant, heartbroken, furious. Seamless loop, no fade out.
```

### Bastião Partido — `bastiao.mp3`
```
Medieval military exploration music, instrumental, G minor, 92 BPM. Steady marching snare and war drum, solemn horn melody, low strings, plucked lute, cold mountain wind. A broken fortress in the snow, patrols and searchlights. Disciplined, tense, proud and weary. Seamless loop, no fade out.
```

### General Aldric, a Última Muralha — `chefeBastiao.mp3`
```
Medieval epic boss battle, instrumental, G minor, 144 BPM. Heroic brass fanfare turned dark, galloping strings, military snares, huge war drums, tolling bell. An undefeated general with a giant shield who refuses to fall. Noble, unstoppable, tragic honor. Seamless loop, no fade out.
```

### Cripta dos Invocadores — `cripta.mp3`
```
Gothic dark fantasy ambient exploration, instrumental, C sharp minor, 72 BPM. Soft pipe organ and whispering wordless choir, slow harp melody, glass chimes, low drone. Purple stone halls, candles, stained glass, summoning circles. Secretive, scholarly, sacred and wrong. Minimal percussion, seamless loop, no fade out.
```

### Ozren, o Mestre dos Círculos — `chefeCripta.mp3`
```
Gothic boss battle, instrumental, C sharp minor, 146 BPM. Virtuoso pipe organ runs, chanting wordless choir, sharp brass, clockwork ticking percussion, bells and war drums. A master summoner controlling spinning circles and giant hands. Ritualistic, precise, grand. Seamless loop, no fade out.
```

### Fenda Corrompida — `fenda.mp3`
```
Surreal dark fantasy ambient, instrumental, F minor with dissonant notes, 64 BPM. Detuned glass bells, reversed music box, warped wordless choir and unstable drone. A cozy village seen in negative, houses floating upside down, watching eyes. Dreamlike, wrong, strangely nostalgic. Sparse percussion, seamless loop, no fade out.
```

### Nagrath, o Verme do Avesso — `chefeFenda.mp3`
```
Surreal dark fantasy boss battle, instrumental, F minor with dissonance, 152 BPM. Frantic glass bells over monstrous low brass, slithering chromatic strings, reversed sounds, warped bells and relentless war drums. A colossal void serpent turning the world inside out. Chaotic, alien, unstoppable. Seamless loop, no fade out.
```

### Trono do Devorador — `trono.mp3`
```
Dark fantasy ambient exploration, instrumental, C minor, 66 BPM. A funeral banquet: deep low brass, slow horn melody, out-of-tune harpsichord, harp, low drone and wind. A giant bitten dining hall with candles and mouths in the floor. Regal, hungry, sickening, ominous. Sparse drums, seamless loop, no fade out.
```

### O Devorador — `chefeTrono.mp3`
```
Colossal dark fantasy boss battle, instrumental, C minor, 150 BPM. Crushing low brass, aggressive horn melody, thundering war drums, chopping strings, deep wordless male choir, harpsichord stabs. An endless hunger sitting on a throne, eating the world. Monstrous, royal, overwhelming. Seamless loop, no fade out.
```

---

## 3. Ritual rápido: arenas

### Santuário Astral — `astral.mp3`
```
Mystic fantasy action music, instrumental, D minor, 104 BPM. Sparkling bells and celesta over warm airy pads, soft pulse drums and steady bass strings. A sanctuary floating among stars. Focused, magical, flowing, good for long play. Seamless loop, no fade out.
```

### Cratera Ígnea — `cratera.mp3`
```
Dark fantasy action music, instrumental, E phrygian, 112 BPM. Low brass, galloping strings, war drums and a short bold brass melody. Fighting inside a burning volcanic crater. Hot, tense, driving. Seamless loop, no fade out.
```

### Ruínas Glaciais — `glacial.mp3`
```
Cold fantasy action music, instrumental, B minor, 92 BPM. Glass bells and icy chimes over a distant wordless choir, deep drone, slow powerful drum hits and freezing wind. Frozen ancient ruins. Crystalline, lonely, majestic. Seamless loop, no fade out.
```

### Floresta Petrificada — `floresta.mp3`
```
Medieval folk fantasy action music, instrumental, A dorian, 90 BPM. Wooden flute and plucked lute, nyckelharpa, frame drum and hand percussion. A forest turned to stone long ago. Earthy, rhythmic, mysterious. Seamless loop, no fade out.
```

### Forja Vulcânica — `forja.mp3`
```
Dark fantasy industrial action music, instrumental, C minor, 120 BPM. Anvil hits on the backbeat, heavy low brass, staccato strings, big drums and bellows-like breaths. A giant volcanic forge at work. Mechanical, hot, determined. Seamless loop, no fade out.
```

---

## 4. Ritual rápido: chefes

### Chefe genérico — `chefe.mp3`
Toca em qualquer chefe do Ritual que não tiver música própria. Com esta, as outras desta seção viram opcionais.
```
Dark fantasy boss battle, instrumental, D minor, 136 BPM. Staccato strings, bold brass melody, wordless choir, galloping bass and powerful war drums. A duel inside a magic circle. Urgent, dangerous, heroic. Seamless loop, no fade out.
```

### Lich Ancestral — `chefe-lich.mp3`
```
Gothic boss battle, instrumental, D harmonic minor, 136 BPM. Chanting wordless choir, pipe organ, tolling bells, staccato strings, brass and battle drums. An ancient undead sorcerer. Cold, regal, deathly. Seamless loop, no fade out.
```

### Golem de Obsidiana — `chefe-golem-obsidiana.mp3`
```
Dark fantasy boss battle, instrumental, E phrygian, 126 BPM. Huge slow-hitting drums under galloping strings, massive low brass power chords, stone impacts. A volcanic glass giant. Heavy, unbreakable, menacing. Seamless loop, no fade out.
```

### Arquimago Caído — `chefe-arquimago-caido.mp3`
```
Dark fantasy boss battle, instrumental, C sharp harmonic minor, 144 BPM. Virtuoso violin and fast strings, dramatic choir, brass, bells and battle drums. A brilliant archmage who fell to madness. Brilliant, bitter, theatrical. Seamless loop, no fade out.
```

### Devorador do Vazio — `chefe-devorador.mp3`
```
Cosmic horror boss battle, instrumental, F minor, 118 BPM. Deep droning choir, slow crushing brass, restless staccato strings, giant war drums, hollow wind. A void creature that swallows light. Immense, hopeless, hungry. Seamless loop, no fade out.
```

### Golem de Ferro — `chefe-golem-ferro.mp3`
```
Dark fantasy boss battle, instrumental, C harmonic minor, 132 BPM. Anvils, chains and gear-like percussion, pounding drums, stomping low brass, staccato strings. An iron war machine powered by magic. Mechanical, relentless, crushing. Seamless loop, no fade out.
```

### Serpente das Cinzas — `chefe-serpente.mp3`
```
Dark fantasy boss battle, instrumental, E phrygian dominant, 140 BPM. Snaking duduk and fast oud, hissing shakers, galloping strings, low brass and battle drums. A giant serpent swimming through ash. Hypnotic, quick, venomous. Seamless loop, no fade out.
```

### O Trio das Bruxas — `chefe-bruxas.mp3`
```
Witch dance boss battle, instrumental, A harmonic minor, 6/8 time, 150 BPM. Three wild fiddles answering each other, hurdy-gurdy, bells, cackling woodwinds, wordless female choir, fast tribal drums. Three witch sisters around a cauldron. Frenzied, wicked, playful. Seamless loop, no fade out.
```

### O Reflexo (Ritual) — `chefe-reflexo.mp3`
```
Uncanny boss battle, instrumental, whole tone scale, 140 BPM. Glass bells, mirrored echoing melodies, cold wordless choir, pulsing strings and tight battle drums. Fighting a copy of yourself. Disorienting, icy, tense. Seamless loop, no fade out.
```

---

## 5. Para o futuro (o jogo ainda não tem onde tocar)

### Cidade Arcana — `cidadeArcana.mp3` (esta já tem lugar no jogo)
```
Handmade medieval fantasy town theme, instrumental, D major, 96 BPM. Wooden flute, harp, lute, warm strings, hand drum and small bells. A city of mages welcoming home the hero who saved every region. Cozy, proud, magical, peaceful. Seamless loop, no fade out.
```

### Santuário (dentro da Cidade Arcana)
```
Sacred fantasy ambient music, instrumental, D major, 60 BPM. Soft harp, gentle wordless choir, singing bowls, warm low strings. An old sanctuary whose lights return one by one. Calm, grateful, luminous. No drums, seamless loop, no fade out.
```

### Regiões purificadas, depois do final
```
Peaceful handmade medieval fantasy exploration, instrumental, D major, 80 BPM. Wooden flute melody, lute, harp, soft strings, light frame drum, birdsong. A once corrupted land healed and blooming again. Relieved, bright, nostalgic. Seamless loop, no fade out.
```

As músicas da Cidade dos Magos (`cidade`) e do Mundo Livre (`mundo`) ficaram de fora porque esses modos estão desligados.
