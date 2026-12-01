<?php

namespace App\Game;

/**
 * Deterministic auto-battle. Same inputs + seed => same log, so the result is computed
 * on the server in one request and the client only replays the returned log.
 */
class BattleSimulator
{
    public const TICK_MS = 100;

    public const LIMIT_MS = 60000;

    private int $rng;

    /** @var array<string, mixed> layer modifier effects, see config/layers.php */
    private array $mods = [];

    private function rand(): float
    {
        $x = $this->rng;
        $x ^= ($x << 13) & 0xFFFFFFFF;
        $x ^= $x >> 17;
        $x ^= ($x << 5) & 0xFFFFFFFF;
        $this->rng = $x;

        return $x / 4294967296;
    }

    /**
     * @param  array[]  $attackers  units: name,class,faction,slot,hp,atk,spd
     * @param  array[]  $defenders
     * @param  array<string, mixed>  $mods  layer modifier effects (empty = plain fight)
     */
    public function simulate(array $attackers, array $defenders, int $seed, array $mods = []): array
    {
        $this->mods = $mods;
        $this->rng = ($seed & 0xFFFFFFFF) ?: 0x9E3779B9;
        $units = [...$this->prepare($attackers, 'a'), ...$this->prepare($defenders, 'd')];
        $start = array_map(fn ($u) => array_intersect_key($u, array_flip(['id', 'key', 'side', 'slot', 'name', 'class', 'faction', 'max'])), $units);
        $events = [];
        $winner = 'defender';

        for ($t = 0; $t <= self::LIMIT_MS; $t += self::TICK_MS) {
            if ($t > 0 && $t % 1000 === 0) {
                $this->perSecond($units, $t, $events);
            }
            foreach (array_keys($units) as $i) {
                if ($units[$i]['hp'] <= 0 || $t < $units[$i]['next']) {
                    continue;
                }
                $units[$i]['next'] = $t + intdiv(100000, (int) round($units[$i]['spd']));
                $this->act($units, $i, $t, $events);
                if (! $this->alive($units, 'a') || ! $this->alive($units, 'd')) {
                    break;
                }
            }

            if (! $this->alive($units, 'd')) {
                $winner = 'attacker';
                break;
            }
            if (! $this->alive($units, 'a')) {
                $winner = 'defender';
                break;
            }
        }

        // On timeout the defence wins (default $winner).
        return ['seed' => $seed, 'winner' => $winner, 'duration' => min($t, self::LIMIT_MS), 'units' => array_values($start), 'events' => $events];
    }

    private function prepare(array $squad, string $side): array
    {
        $bonus = Stats::factionBonus($squad);
        $out = [];
        foreach ($squad as $s) {
            $enemy = $side === 'd';
            $hpMult = $this->mods[$enemy ? 'enemy_hp' : 'player_hp'] ?? 1;
            $atkMult = $this->mods[$enemy ? 'enemy_atk' : 'player_atk'] ?? 1;
            $hp = max(1, (int) round($s['hp'] * (1 + $bonus['hp']) * $hpMult));
            $next = 400 + $s['slot'] * 60 + (int) ($this->rand() * 200);
            $out[] = [
                'id' => $side.$s['slot'], 'key' => $s['key'] ?? null, 'side' => $side, 'slot' => $s['slot'], 'name' => $s['name'], 'class' => $s['class'],
                'faction' => $s['faction'], 'hp' => $hp, 'max' => $hp, 'atk' => $s['atk'] * (1 + $bonus['atk']) * $atkMult,
                'spd' => $enemy ? $s['spd'] * ($this->mods['enemy_spd'] ?? 1) : $s['spd'], 'skill' => $s['skill'] ?? 1,
                'rage' => $this->mods['rage_start'] ?? 0,
                'shield' => $enemy && $s['slot'] < 3 ? (int) round($hp * ($this->mods['enemy_front_shield'] ?? 0)) : 0,
                'next' => $enemy && ! empty($this->mods['first_strike']) ? $s['slot'] * 10 : $next,
            ];
        }

        return $out;
    }

    /** Per-second layer effects: enemy regeneration and player decay. */
    private function perSecond(array &$units, int $t, array &$events): void
    {
        foreach ($units as $j => $u) {
            if ($u['hp'] <= 0) {
                continue;
            }
            if ($u['side'] === 'd' && ! empty($this->mods['enemy_regen']) && empty($this->mods['no_heal'])) {
                $h = (int) round($u['max'] * $this->mods['enemy_regen']);
                $units[$j]['hp'] = min($u['max'], $u['hp'] + $h);
                $events[] = ['t' => $t, 'k' => 'heal', 's' => $u['id'], 'd' => $u['id'], 'v' => $h, 'hp' => $units[$j]['hp'], 'ult' => false];
            } elseif ($u['side'] === 'a' && ! empty($this->mods['player_decay'])) {
                $this->hurt($units, $j, max(1, (int) round($u['max'] * $this->mods['player_decay'])), $t, $events);
            }
        }
    }

    /** Direct damage that is not an attack (decay, thorns). */
    private function hurt(array &$units, int $j, int $dmg, int $t, array &$events): void
    {
        $units[$j]['hp'] = max(0, $units[$j]['hp'] - $dmg);
        $events[] = ['t' => $t, 'k' => 'dot', 'd' => $units[$j]['id'], 'v' => $dmg, 'hp' => $units[$j]['hp']];
        if ($units[$j]['hp'] === 0) {
            $events[] = ['t' => $t, 'k' => 'die', 'd' => $units[$j]['id']];
        }
    }

    private function alive(array $units, string $side): bool
    {
        foreach ($units as $u) {
            if ($u['side'] === $side && $u['hp'] > 0) {
                return true;
            }
        }

        return false;
    }

    private function foes(array $units, string $side, bool $ranged): array
    {
        $alive = array_keys(array_filter($units, fn ($u) => $u['side'] !== $side && $u['hp'] > 0));
        if (! $ranged) {
            $front = array_values(array_filter($alive, fn ($i) => $units[$i]['slot'] < 3));
            if ($front) {
                return $front;
            }
        }

        return array_values($alive);
    }

    private function act(array &$units, int $i, int $t, array &$events): void
    {
        $u = $units[$i];
        $ranged = config("heroes.classes.{$u['class']}.ranged") && $u['class'] !== 'warden';
        $ult = $u['rage'] >= 100;
        $gain = $u['side'] === 'd' ? 20 * ($this->mods['enemy_rage_gain'] ?? 1) : 20;
        $units[$i]['rage'] = $ult ? 0 : $u['rage'] + $gain;

        if ($u['class'] === 'warden' && $ult) { // heal all allies 15% max hp
            if (! empty($this->mods['no_heal'])) {
                return;
            }
            foreach ($units as $j => $a) {
                if ($a['side'] === $u['side'] && $a['hp'] > 0) {
                    $h = (int) round($a['max'] * 0.15);
                    $units[$j]['hp'] = min($a['max'], $a['hp'] + $h);
                    $events[] = ['t' => $t, 'k' => 'heal', 's' => $u['id'], 'd' => $a['id'], 'v' => $h, 'hp' => $units[$j]['hp'], 'ult' => true];
                }
            }

            return;
        }

        $pool = $this->foes($units, $u['side'], $ranged || $u['class'] === 'warden');
        if (! $pool) {
            return;
        }

        $targets = match (true) {
            $ult && $u['class'] === 'mage' => ['mult' => 1.2, 'ids' => $pool],
            $ult && $u['class'] === 'marksman' => ['mult' => 3.0, 'ids' => [$this->weakest($units, $pool)]],
            $ult => ['mult' => $u['class'] === 'blade' ? 2.5 : 1.5, 'ids' => [$pool[(int) ($this->rand() * count($pool))]]],
            default => ['mult' => 1.0, 'ids' => [$pool[(int) ($this->rand() * count($pool))]]],
        };

        if ($ult) { // skill level strengthens the ultimate
            $targets['mult'] *= 1 + config('progression.skill.ult_bonus') * ($u['skill'] - 1);
        }

        foreach ($targets['ids'] as $j) {
            $adv = config("heroes.advantage.{$u['faction']}") === $units[$j]['faction'] ? 1.25 : 1.0;
            $dmg = max(1, (int) round($u['atk'] * $targets['mult'] * (0.9 + 0.2 * $this->rand()) * $adv * $this->layerDamage($u, $units[$j], $t)));
            $absorbed = min($units[$j]['shield'], $dmg);
            $units[$j]['shield'] -= $absorbed;
            $units[$j]['hp'] = max(0, $units[$j]['hp'] - ($dmg - $absorbed));
            $units[$j]['rage'] = min(100, $units[$j]['rage'] + 10);
            $events[] = ['t' => $t, 'k' => 'atk', 's' => $u['id'], 'd' => $units[$j]['id'], 'v' => $dmg - $absorbed, 'hp' => $units[$j]['hp'], 'ult' => $ult];
            if ($units[$j]['hp'] === 0) {
                $events[] = ['t' => $t, 'k' => 'die', 'd' => $units[$j]['id']];
            }
            if ($units[$j]['side'] === 'd' && ! empty($this->mods['thorns']) && $units[$i]['hp'] > 0) {
                $this->hurt($units, $i, max(1, (int) round($dmg * $this->mods['thorns'])), $t, $events);
            }
        }

        if ($ult && $u['class'] === 'guardian' && $units[$i]['hp'] > 0 && empty($this->mods['no_heal'])) { // self-heal 15%
            $h = (int) round($u['max'] * 0.15);
            $units[$i]['hp'] = min($u['max'], $units[$i]['hp'] + $h);
            $events[] = ['t' => $t, 'k' => 'heal', 's' => $u['id'], 'd' => $u['id'], 'v' => $h, 'hp' => $units[$i]['hp'], 'ult' => true];
        }
    }

    /** Layer rules that scale a single hit. */
    private function layerDamage(array $attacker, array $target, int $t): float
    {
        $m = ($this->mods['class_dmg'][$attacker['class']] ?? 1.0);
        if ($attacker['side'] === 'd') {
            if (isset($this->mods['enrage_after']) && $t >= $this->mods['enrage_after']) {
                $m *= $this->mods['enrage_mult'] ?? 1;
            }
            if ($target['slot'] >= 3) {
                $m *= $this->mods['back_row_dmg'] ?? 1;
            }
        }

        return $m;
    }

    private function weakest(array $units, array $ids): int
    {
        usort($ids, fn ($a, $b) => $units[$a]['hp'] <=> $units[$b]['hp']);

        return $ids[0];
    }
}
