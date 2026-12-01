<?php

namespace App\Console\Commands;

use App\Game\HeroCatalog;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

#[Signature('art:prompts {--seasons=6 : How many season heroes to include} {--out=storage/app/art/prompts.json : Where to write the prompt list}')]
#[Description('Write one image prompt per hero, season hero and enemy, in one consistent style, for generating raster art')]
class ArtPrompts extends Command
{
    /** Shared look so every character matches the landing art and each other. */
    public const STYLE = 'Painterly dark-fantasy character art in the style of a premium mobile RPG: rich oil-paint texture, strong silhouette, deep near-black blues (#07080D, #12141C), dramatic chiaroscuro.';

    public const FRAME = 'Full body, standing, three-quarter view turned slightly toward the viewer, the whole figure in frame from the top of the head to the feet, centered, with a little empty space around it. The background is fully transparent.';

    private const CLASS_LOOK = [
        'guardian' => 'heavy plate armour, a tall kite shield held in front, a short sword, and a crested great helm',
        'blade' => 'lighter fitted armour, a long two-handed sword held ready, and a horned half-helm',
        'marksman' => 'a hooded travelling cloak over leather armour, a recurve longbow, and a quiver of arrows on the back',
        'mage' => 'long layered robes, a tall pointed hood, and a staff crowned with a glowing orb',
        'warden' => 'robes over light armour, a staff with a hanging lantern, and a faint halo of light behind the head',
    ];

    private const FACTION_LOOK = [
        'order' => ['the Order', 'gold trim and sun motifs on dark steel', 'warm amber (#E8B45A)'],
        'exiles' => ['the Exiles', 'weathered steel, a torn indigo cloak and a broken-circle sigil', 'cold steel blue (#4C8DFF)'],
        'deepborn' => ['the Deepborn', 'sea-glass plates, barnacled edges and an eye sigil', 'teal-cyan (#22D3EE)'],
        'ashen' => ['the Ashen', 'charred black armour with glowing ember cracks and a flame sigil', 'ember red (#E5484D)'],
    ];

    private const RARITY_LOOK = [
        'common' => 'Plain, practical gear.',
        'rare' => 'Well-made gear with some ornament.',
        'epic' => 'Ornate gear, with faint violet embers drifting around the figure.',
        'legendary' => 'Masterwork gear and a radiant crown of golden light behind the head, clearly legendary.',
    ];

    private const BIOME_LOOK = [
        ['Collapsed Halls', 'ragged marauders and guards in rusted, mismatched armour scavenged from a fallen fortress', 'rust orange (#D29A62)'],
        ['Fungal Caverns', 'spore creatures with wide glowing mushroom caps for heads, lumpy fungal bodies and drifting luminous spores', 'bioluminescent green (#9BE07A)'],
        ['Drowned City', 'drowned dead in waterlogged armour, hung with seaweed, with fin-like growths and dripping water', 'sea teal (#5FD1C4)'],
        ['Deep Forges', 'stone golems with molten cracks for the front ranks and living fire spirits for the casters and archers', 'forge orange (#FFA24A)'],
        ['Bone Forest', 'skeletons in ancient armour, pale bone showing through the gaps, hollow eye sockets', 'pale bone white (#E6DFC8)'],
        ['Heart of the Rift', 'tentacled spawn of the abyss with one great burning eye and no legs, writhing tendrils below', 'abyssal violet (#B49BFF)'],
    ];

    public function handle(): int
    {
        $prompts = [];
        foreach (config('heroes.heroes') as $key => [$name, $class, $faction, $rarity]) {
            $prompts[] = ['key' => $key, 'kind' => 'hero', 'name' => $name, 'prompt' => $this->hero($name, $class, $faction, $rarity)];
        }
        for ($n = 1; $n <= (int) $this->option('seasons'); $n++) {
            $key = HeroCatalog::seasonKey($n);
            [$name, $class, $faction, $rarity] = HeroCatalog::get($key);
            $prompts[] = ['key' => $key, 'kind' => 'hero', 'name' => $name, 'prompt' => $this->hero($name, $class, $faction, $rarity)];
        }
        foreach (config('heroes.biomes') as $i => $biome) {
            foreach (array_keys(config('heroes.classes')) as $class) {
                $prompts[] = ['key' => "b$i-$class", 'kind' => 'enemy', 'name' => $biome[$class][0], 'prompt' => $this->enemy($i, $biome[$class][0], $class, false)];
            }
            $prompts[] = ['key' => "b$i-boss", 'kind' => 'enemy', 'name' => 'Boss: '.$biome['guardian'][0], 'prompt' => $this->enemy($i, $biome['guardian'][0], 'guardian', true)];
        }

        $path = base_path((string) $this->option('out'));
        File::ensureDirectoryExists(dirname($path));
        File::put($path, json_encode($prompts, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)."\n");
        $this->info(count($prompts)." prompts written to {$this->option('out')}");

        return self::SUCCESS;
    }

    private function hero(string $name, string $class, string $faction, string $rarity): string
    {
        [$factionName, $materials, $light] = self::FACTION_LOOK[$faction];

        return implode("\n", [
            self::STYLE,
            "Subject: $name, a ".config("heroes.classes.$class.label")." hero of $factionName, wearing ".self::CLASS_LOOK[$class].", with $materials. ".self::RARITY_LOOK[$rarity],
            "Lighting: a strong $light rim light from behind outlines the whole silhouette; the front of the figure stays in deep shadow, with only the eyes, metal edges and magic catching light.",
            self::FRAME,
            'One character only. No text, no logo, no watermark, no frame, no ground scenery.',
        ]);
    }

    private function enemy(int $biome, string $name, string $class, bool $boss): string
    {
        [$biomeName, $species, $light] = self::BIOME_LOOK[$biome];
        $role = $boss
            ? "Subject: the boss of the $biomeName, a huge, menacing champion version of the $name, crowned with jagged spikes, twice the bulk of its kin."
            : "Subject: $name, a ".strtolower(config("heroes.classes.$class.label"))." among the enemies of the $biomeName.";

        return implode("\n", [
            self::STYLE,
            "$role The enemies of this layer are $species. Glowing red eyes. Hostile, eerie and readable at small size.",
            "Lighting: a strong $light rim light from behind outlines the silhouette; the body stays in deep shadow.",
            self::FRAME,
            'One creature only. No text, no logo, no watermark, no frame, no ground scenery.',
        ]);
    }
}
