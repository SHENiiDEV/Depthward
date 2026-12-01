import { Head, usePage } from '@inertiajs/react';
import { Shell } from '../Components/ui';

const titles = { terms: 'Terms & Conditions', privacy: 'Privacy Policy', refund: 'Refund Policy' };

// Placeholder texts: must be reviewed by a lawyer before launch.
export default function Legal({ page }) {
    const { company } = usePage().props;
    const body = {
        terms: ['Depthward (the "Service") is operated by ' + company.name + '. By creating an account you confirm you are at least 18 years old and accept these terms.',
            'Crystals are a virtual in-game item with no monetary value. They cannot be withdrawn, exchanged for money or transferred to other players.',
            'The Service is not available in all countries.'],
        privacy: ['This policy explains how ' + company.name + ' processes personal data: email, name, phone number, date of birth and address, collected to run your account and process payments.',
            'You can change your name, address and phone number in your profile. Contact ' + company.email + ' for data requests.'],
        refund: ['Purchases of virtual items are final once delivered, except where required by law or where the item was not delivered.',
            'For payment issues contact ' + company.email + ' with your order number.'],
    }[page];
    return (
        <Shell>
            <Head title={titles[page]} />
            <article className="w-full max-w-2xl">
                <h1 className="font-display text-3xl text-amber">{titles[page]}</h1>
                <p className="mt-1 text-xs text-muted">Version {company.documentsVersion}</p>
                <div className="mt-6 space-y-4 text-muted">{body.map((p) => <p key={p}>{p}</p>)}</div>
                <p className="mt-8 text-sm text-muted">{company.name}<br />{company.address}<br />Reg. no. {company.regNumber}<br />{company.email}</p>
            </article>
        </Shell>
    );
}
