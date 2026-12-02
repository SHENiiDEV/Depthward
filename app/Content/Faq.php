<?php

namespace App\Content;

/**
 * Questions for the FAQ page, grouped by topic. Numbers come from config so answers match the game.
 */
class Faq
{
    /**
     * @return list<array{title: string, items: list<array{q: string, a: string}>}>
     */
    public function groups(): array
    {
        $summon = config('progression.summon');
        $email = config('company.email');

        return [
            ['title' => 'Getting started', 'items' => [
                ['q' => 'Is Depthward free?', 'a' => 'Yes. Every mode can be played for free. The shop sells optional crystals, packs, Premium and the Season Pass.'],
                ['q' => 'Do I need to download anything?', 'a' => 'No. Depthward runs in your browser on a phone, tablet or computer.'],
                ['q' => 'Who can play?', 'a' => 'Players aged 18 and over, in the countries offered at registration.'],
                ['q' => 'What do I need to register?', 'a' => 'An email address, a password, your name, phone number, date of birth and address. We explain why in the Privacy Policy.'],
            ]],
            ['title' => 'Gameplay', 'items' => [
                ['q' => 'How do battles work?', 'a' => 'Battles play themselves and last about a minute. You choose the squad, the formation and the upgrades before the fight.'],
                ['q' => 'What happens while I am away?', 'a' => 'Your squad keeps descending. Up to '.config('progression.offline.cap_hours').' hours of progress are waiting in the camp when you come back.'],
                ['q' => 'What is energy?', 'a' => 'Descent fights cost energy. You have up to '.config('progression.energy.max').' points and one comes back every '.intdiv(config('progression.energy.seconds_per_point'), 60).' minutes. The Tower uses no energy.'],
                ['q' => 'Is there an end to the descent?', 'a' => 'No. Every 10th floor has a boss and every 50th floor opens a new layer. From floor '.config('abyss.min_depth').' you can be reborn for permanent bonuses.'],
                ['q' => 'Are Arena rivals real players?', 'a' => 'No. Arena rivals are computer-controlled and are marked as AI in the game.'],
            ]],
            ['title' => 'Summons', 'items' => [
                ['q' => 'What are the drop rates?', 'a' => sprintf('Legendary %d%%, epic %d%%, rare %d%%, common %d%%.', $summon['rates']['legendary'], $summon['rates']['epic'], $summon['rates']['rare'], $summon['rates']['common'])],
                ['q' => 'Is a legendary guaranteed?', 'a' => 'Yes, by the '.$summon['pity'].'th summon. Your first summon is free and always gives an epic hero, and a ×10 summon always contains a rare or better hero.'],
                ['q' => 'What happens with duplicates?', 'a' => 'A duplicate adds a star to the hero, up to '.$summon['max_stars'].' stars. Past that it turns into '.$summon['duplicate_gold'].' gold.'],
            ]],
            ['title' => 'Payments', 'items' => [
                ['q' => 'Which payment methods are accepted?', 'a' => 'Visa and Mastercard cards, through our payment service provider. We never see or store your full card number.'],
                ['q' => 'Why must I confirm my email before buying?', 'a' => 'So receipts reach you and nobody else can buy with your account. The confirmation link is in your welcome email.'],
                ['q' => 'Can crystals be exchanged for money?', 'a' => 'No. Crystals and other in-game items are virtual and cannot be withdrawn, exchanged or transferred.'],
                ['q' => 'Can I get a refund?', 'a' => 'If an item was not delivered, you were charged twice or the law gives you the right. See the Refund Policy and write to '.$email.' within 14 days.'],
            ]],
            ['title' => 'Account', 'items' => [
                ['q' => 'I forgot my password.', 'a' => 'Use "Forgot password?" on the login page and we will email you a reset link.'],
                ['q' => 'How do I delete my account?', 'a' => 'Write to '.$email.' from the email address of your account.'],
            ]],
        ];
    }
}
