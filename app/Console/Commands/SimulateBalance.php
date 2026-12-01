<?php

namespace App\Console\Commands;

use App\Game\PlayerSimulation;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('game:simulate {--days=60 : Days to simulate} {--energy=240 : Energy spent per day} {--until=160 : Stop once this depth is reached}')]
#[Description('Simulate a free player with the real battle engine and report when each difficulty wall is reached and cleared')]
class SimulateBalance extends Command
{
    public function handle(): int
    {
        $started = microtime(true);
        $result = (new PlayerSimulation((int) $this->option('energy')))->run((int) $this->option('days'), (int) $this->option('until'));

        $this->table(['Day', 'Depth', 'Min level', 'Fights', 'Wins'], array_map(fn (array $d) => array_values($d), $result['days']));

        $rows = [];
        foreach (PlayerSimulation::walls($result['cleared']) as $wall => $w) {
            $rows[] = [$wall, $w['arrived'] ?? '—', $w['cleared'] ?? 'not cleared', $w['days'] ?? '—'];
        }
        $this->table(['Wall', 'Reached on day', 'Cleared on day', 'Days at wall'], $rows);
        $this->line(sprintf('Simulated in %.1fs', microtime(true) - $started));

        return self::SUCCESS;
    }
}
