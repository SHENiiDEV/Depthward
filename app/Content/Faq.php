<?php

namespace App\Content;

/**
 * Questions for the FAQ page, grouped by topic. Each answer is a list of paragraphs.
 * Numbers come from config so the answers always match the game.
 */
class Faq
{
    /**
     * @return list<array{title: string, items: list<array{q: string, a: list<string>}>}>
     */
    public function groups(): array
    {
        $summon = config('progression.summon');
        $energyMax = config('progression.energy.max');
        $energyMinutes = intdiv(config('progression.energy.seconds_per_point'), 60);
        $offline = config('progression.offline.cap_hours');
        $rebirth = config('abyss.min_depth');
        $season = config('seasons');
        $arena = config('modes.arena');
        $premium = config('shop.premium');
        $email = config('company.email');
        $company = config('company.name');
        $excluded = count(config('countries.excluded'));

        return [
            ['title' => 'Getting started', 'items' => [
                ['q' => 'Is Depthward free?', 'a' => [
                    'Yes. You can create an account, collect heroes and play every mode without paying: the descent, the Tower of Trials, the Arena, the daily expeditions and the seasons. No mode is locked behind a purchase.',
                    'The shop sells optional extras: crystals, one-time packs, Premium for 30 days and the Season Pass. They make some things faster, add rewards or, like Premium\'s auto-farm, add a convenience, but the free path reaches the same modes and floors. Even the season\'s legendary hero is on the free track.',
                    'Prices are always shown in the shop before you pay, and you confirm each purchase yourself. There are no automatic charges.',
                ]],
                ['q' => 'Do I need to download anything?', 'a' => [
                    'No. Depthward runs in your web browser. Open the site, create an account and you are playing, with nothing to install and no store to go through.',
                    'The same account works on your phone, tablet and computer. Your heroes and progress are saved on our servers, so you can start a battle on your laptop and collect your rewards on your phone later.',
                ]],
                ['q' => 'Who can play?', 'a' => [
                    'Depthward is for players aged 18 and over. You confirm your date of birth when you register, and the age is checked on our side as well.',
                    'The game is not offered in every country. At the moment '.$excluded.' countries are not available, and they cannot be picked in the registration form. If your country is missing from the list, the Service is not offered there yet.',
                ]],
                ['q' => 'What do I need to register?', 'a' => [
                    'Registration takes three short steps. First your email address and a password. Then your first and last name, phone number and date of birth. Last, your address: street, city, country and postal code, and your acceptance of the Terms and the Privacy Policy.',
                    'We ask for these details to confirm your age and country and to keep payments safe. The Privacy Policy explains what each one is used for, who receives it and how long we keep it.',
                    'After you register you receive a welcome email with a confirmation link. You can play straight away, but you need to confirm your email before you buy anything.',
                ]],
                ['q' => 'Which heroes do I start with?', 'a' => [
                    'You begin with three heroes of the Order: Varyn the guardian, Seren the blade and Halric the marksman. Together they cover the front row and the back row of your first squad.',
                    'Your first summon is free and always gives an epic hero, so by your first few minutes in the game you have four heroes. Step-by-step advice is in the guide "Your first hour in the Rift".',
                ]],
            ]],
            ['title' => 'Gameplay', 'items' => [
                ['q' => 'How do battles work?', 'a' => [
                    'Battles play themselves and last about a minute. Your heroes attack, use their ultimate skills and target enemies on their own. You do not tap during the fight.',
                    'The decisions that matter come before the clash. You choose up to five heroes, place them on a grid of two rows, level them up, give them equipment and upgrade their ultimate skills. The front row takes the hits, the back row deals damage from safety, and ranged heroes can reach the enemy\'s back row.',
                    'Factions matter too. Each faction strikes one other faction 25% harder, and three or five heroes of one faction give the whole squad a bonus. When a battle is lost, the answer is usually a better formation, not a faster finger.',
                ]],
                ['q' => 'What happens while I am away?', 'a' => [
                    'Your squad keeps descending without you and earns gold. When you come back to the camp, a window shows how long you were away and how much gold is waiting.',
                    'Offline earnings are counted for up to '.$offline.' hours. After that they stop growing until you collect them, so it pays to look in at least once or twice a day.',
                    'Offline gold is calculated from the depth you have already reached. Pushing deeper while you play also makes your time away more rewarding.',
                ]],
                ['q' => 'What is energy?', 'a' => [
                    'Each fight in the descent costs energy. You can hold up to '.$energyMax.' points, and one point comes back every '.$energyMinutes.' minutes, even when you are not playing. Deeper floors cost a little more energy than the first ones.',
                    'The Tower of Trials, the Arena and the expeditions do not use energy. They have their own daily attempts instead, so you always have something to do when your energy is low.',
                    'Premium raises your energy limit by half, and the Abyss bonus "Endless Reserves" adds +5 maximum energy per level.',
                ]],
                ['q' => 'Is there an end to the descent?', 'a' => [
                    'No. Floors are generated without end. Every 10th floor is guarded by a boss, and every 50th floor opens a new layer with its own creatures, light and rules. After the sixth layer the circle begins again, this time with elite enemies.',
                    'From floor '.$rebirth.' you can be reborn. The descent starts over from the first floor, but you keep your heroes, their levels, your equipment and your collection, and you bring back Abyss Shards for permanent bonuses. Each new descent goes faster than the last.',
                ]],
                ['q' => 'What are walls?', 'a' => [
                    'Walls are floors where the enemies are much stronger than on the floors just before them. The first one waits at floor 30.',
                    'When you reach a wall, it is time to strengthen your squad rather than keep trying the same fight: level up heroes with gold, equip the items bosses dropped, upgrade ultimate skills with runes from the Tower, or summon a hero who counters the wall\'s faction.',
                ]],
                ['q' => 'Are Arena rivals real players?', 'a' => [
                    'No. Every Arena rival is computer-controlled, and the game marks each one as AI. You are never matched against another person\'s squad without knowing it.',
                    'You get '.$arena['attempts'].' attempts a day and choose from '.$arena['offered'].' rivals each time. Most of them are a little weaker than you, some are about equal and a few are stronger and pay more rating and tokens for a win. A loss costs '.$arena['loss_rating'].' rating.',
                    'Rating moves you up the leagues: Bronze, Silver, Gold, Platinum, Diamond and Master, and past those an endless ladder of Legend ranks. Arena tokens can be exchanged for summon scrolls.',
                ]],
            ]],
            ['title' => 'Summons', 'items' => [
                ['q' => 'What are the drop rates?', 'a' => [
                    sprintf('Every summon uses the same published odds: legendary %d%%, epic %d%%, rare %d%%, common %d%%. They are shown in the game on the summon screen and in our guide "Summoning: rates and pity".', $summon['rates']['legendary'], $summon['rates']['epic'], $summon['rates']['rare'], $summon['rates']['common']),
                    'The odds do not change with the time of day, your spending or how long you have played. The only exceptions are the guarantees below, which always work in your favour.',
                ]],
                ['q' => 'Is a legendary guaranteed?', 'a' => [
                    'Yes. A legendary hero is guaranteed by the '.$summon['pity'].'th summon. The game counts your summons since your last legendary and shows how many are left on the summon screen. When you get a legendary, early or by the guarantee, the counter starts again.',
                    'Two more guarantees apply: your first summon is free and always gives an epic hero, and a ×10 summon always contains at least one rare or better hero.',
                ]],
                ['q' => 'What happens with duplicates?', 'a' => [
                    'A duplicate is never wasted. Summoning a hero you already own adds a star to that hero, up to '.$summon['max_stars'].' stars, and every star makes the hero stronger.',
                    'Once a hero has all '.$summon['max_stars'].' stars, further duplicates turn into '.$summon['duplicate_gold'].' gold each, which you can spend on hero levels.',
                ]],
                ['q' => 'Where do scrolls come from?', 'a' => [
                    'One summon costs one scroll. Thursday\'s expedition rewards scrolls, Arena tokens can be exchanged for them at '.$arena['tokens_per_scroll'].' tokens per scroll, and you can buy them with crystals: '.$summon['crystals_per_scroll'].' crystals per scroll.',
                    'Crystals come from daily quests, Tower milestones and the Friday expedition, and they can also be bought in the shop.',
                ]],
            ]],
            ['title' => 'Premium and the Season Pass', 'items' => [
                ['q' => 'What does Premium give?', 'a' => [
                    'Premium lasts 30 days from the purchase and does not renew by itself. While it is active, your energy limit is raised by half, you can collect '.$premium['daily_crystals'].' crystals once a day in the shop, and you can auto-farm your current floor.',
                    'Auto-farm runs up to '.$premium['autofarm_max_fights'].' fights on your current floor in one go and shows the total gold, experience and items. It stops early if your squad loses or runs out of energy.',
                ]],
                ['q' => 'What is the Season Pass?', 'a' => [
                    'A season lasts '.$season['weeks'].' weeks. You earn season points from daily quests, new descent floors, new Tower floors and Arena wins, and every '.$season['pass']['points_per_level'].' points raise your season level, up to level '.$season['pass']['levels'].'.',
                    'Every season level unlocks a reward on the free track. The Season Pass adds a second track with more rewards for the same levels.',
                    'Each season brings a new legendary hero. With the Season Pass you receive the hero at level '.$season['pass']['hero_level_premium'].'; on the free track you receive the same hero at level '.$season['pass']['hero_level_free'].'.',
                ]],
            ]],
            ['title' => 'Payments', 'items' => [
                ['q' => 'Which payment methods are accepted?', 'a' => [
                    'You can pay with Visa and Mastercard cards. When you confirm a purchase you are taken to the secure payment page of our payment service provider, where you enter your card details.',
                    'We never see or store your full card number. We only receive the result of the payment, so we can deliver your items and show the order in your purchase history.',
                ]],
                ['q' => 'Why must I confirm my email before buying?', 'a' => [
                    'Confirming your email proves the address is yours. Receipts and payment messages then reach you, and nobody who signs up with your address can buy in your name.',
                    'The confirmation link is in the welcome email we send after registration. If you cannot find it, check your spam folder or write to '.$email.'.',
                ]],
                ['q' => 'Can crystals be exchanged for money?', 'a' => [
                    'No. Crystals and every other in-game item, including heroes, scrolls, runes, gold and equipment, are virtual items. They have no money value and cannot be withdrawn, exchanged for money or transferred to another player.',
                    'This keeps the game fair: there is no trading between accounts, and progress can only be earned or bought inside your own account.',
                ]],
                ['q' => 'Can I get a refund?', 'a' => [
                    'Virtual items are delivered to your account right after the payment is confirmed. We refund a purchase when the item was not delivered and cannot be delivered, when you were charged twice for the same order, when the item was not as described, or when the law where you live gives you the right.',
                    'Write to '.$email.' within 14 days of the purchase with your account email, the order number from your purchase history and what went wrong. The full rules are in our Refund Policy.',
                ]],
            ]],
            ['title' => 'Account and support', 'items' => [
                ['q' => 'I forgot my password.', 'a' => [
                    'Choose "Forgot password?" on the login page and enter the email address of your account. We send you a link to set a new password.',
                    'If the email does not arrive within a few minutes, check your spam folder. If it still is not there, write to '.$email.' from the same address.',
                ]],
                ['q' => 'Can I change my details?', 'a' => [
                    'You can change your name, phone number and address in your profile at any time. Your purchase history is in the profile too.',
                    'To change the email address of your account or anything else you cannot edit yourself, write to '.$email.'.',
                ]],
                ['q' => 'How do I delete my account?', 'a' => [
                    'Write to '.$email.' from the email address of your account and ask us to delete it. We remove your account and personal data within 30 days, as the Privacy Policy describes.',
                    'Deleting an account is permanent: your heroes, progress and virtual items are lost and cannot be restored. Records we must keep by law, such as payment records, are kept for the period the law requires, as described in the Privacy Policy.',
                ]],
                ['q' => 'How do I contact support?', 'a' => [
                    'Write to '.$email.'. Tell us the email address of your account and, for payment questions, the order number. '.$company.' operates Depthward and answers all support requests.',
                ]],
            ]],
        ];
    }
}
