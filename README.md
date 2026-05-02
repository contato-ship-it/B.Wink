# B.Wink

Tower Defense + Dungeon Sim inspirado no manhwa coreano **"Me Tornei um Tirano num Jogo de Defesa"** (Tyrant of the Defense Game). Roda como PWA no Safari do iPad com gráficos pixel-art.

> Status: **vertical slice em construção** — Fase 0 (setup) e Fase 1 (loop básico de TD) implementadas.

## Stack

- **Phaser 3.80** + TypeScript 5 + Vite 5
- **Zustand** (estado global serializável)
- **Tailwind** (UI overlays)
- **Howler.js** + **idb-keyval** (áudio + saves)
- **vite-plugin-pwa** (manifest, service worker, instalável no iPad)
- **Vitest** (testes unitários)

## Como rodar

```bash
# Instalar deps
npm install

# Dev local
npm run dev                     # http://localhost:5173

# Dev no iPad da mesma rede
npm run dev -- --host           # exibe http://192.168.x.x:5173 — abrir no Safari iPad

# Para PWA / Service Worker no iPad (precisa HTTPS)
# Opção A: ngrok http 5173
# Opção B: vite-plugin-mkcert (gerar cert local)

# Testes e qualidade
npm run typecheck
npm test                        # vitest
npm run build                   # tsc --noEmit && vite build
npm run preview                 # serve /dist localmente

# Re-gerar ícones placeholder do PWA
npm run icons:generate
```

## Estrutura

```
src/
├── config/         constants, gameConfig (Phaser)
├── scenes/         Boot, Preload, MainMenu, Defense, HUD, GameOver, Victory
├── entities/       Tower, Monster, Projectile (extendem GameObjects do Phaser)
├── systems/        WaveManager, PathSystem, TargetingSystem, EventSystem
├── store/          Zustand: gameStore, runStore, kingdomStore
├── data/           towers, monsters, waves (data-driven balance)
├── utils/          rng, math, platform (isIOS, wakeLock)
└── ui/styles/      Tailwind CSS
public/
├── icons/          ícones PWA (gerados via scripts/generate-icons.mjs)
└── assets/         tilesets, sprites, áudio (vazios — adicionar packs depois)
```

## Loop de gameplay (atual)

1. **MainMenu** → toque em "INICIAR DIA 1"
2. **DefenseScene** carrega o mapa demo, inicia ondas
3. Toque numa torre no menu inferior → toque num tile verde livre pra construir
4. Cada inimigo morto rende ouro
5. **Victory** após limpar todas as ondas / **GameOver** se o HQ chegar a 0 HP

## Roadmap (próximas fases)

- **Fase 2:** PlacementSystem touch refinado, upgrade de torres, pinch-zoom
- **Fase 3:** Heróis + DungeonRunner (auto-battler tick-based)
- **Fase 4:** NarrativeSystem + escolhas morais + IndexedDB save/load
- **Fase 5:** Lights2D + partículas + áudio + 5 fases finalizadas
- **Fase 6:** Deploy PWA (GitHub Pages / Netlify)

## Assets

Os sprites são placeholders geométricos gerados em código. Para arte real, recomendados (todos com licenças permissivas):

- **Mana Seed Character Base** (Seliel) — heróis top-down
- **0x72 Dungeon Tileset II** — masmorras (CC0)
- **Pixel Crawler** (Anokolisa) — monstros
- **Kenney Tower Defense Top-Down** — torres / UI (CC0)
- **PIPOYA Free RPG Tileset** — overworld
- **Pimen Free Effects** / **Codemanu VFX** — partículas
- **Kenney Audio Pack** + **OpenGameArt** (filtrar CC0/CC-BY)

Coloque cada pack em `public/assets/<categoria>/<pack>/` com seu `LICENSE.txt` original.

## Inspiração

Manhwa: **"Me Tornei um Tirano num Jogo de Defesa"** (Nexus Scan PT-BR).
Premissa: protagonista preso num jogo precisa defender o castelo entre ondas E enviar heróis pra masmorras pra coletar recursos/skills. O jogo ainda adiciona uma camada de gestão de reino com decisões morais (o "tirano").

## Licença

Veja `LICENSE`.
