import { Head, usePage } from '@inertiajs/react';
import { Card, Shell } from '../../Components/ui';
import { money } from '../../money';

function Form({ data, label, className }) {
    return (
        <form method="post" action="/payments/callback">
            {Object.entries(data).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <button className={`min-h-11 w-full rounded-lg font-semibold ${className}`}>{label}</button>
        </form>
    );
}

// Fake payment page used only while PAYMENT_DRIVER=test.
export default function TestGateway({ order, paid, failed }) {
    const { company } = usePage().props;
    return (
        <Shell>
            <Head title="Test payment" />
            <Card>
                <p className="mb-2 rounded bg-danger/20 p-2 text-center text-xs text-danger">TEST GATEWAY — no real money is charged</p>
                <h1 className="font-display text-2xl">Payment</h1>
                <dl className="mt-4 space-y-1 text-sm">
                    <div className="flex justify-between"><dt className="text-muted">Merchant</dt><dd>{company.name}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">Order</dt><dd>{order.number}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">Item</dt><dd>{order.product}</dd></div>
                    <div className="flex justify-between text-lg"><dt className="text-muted">Total</dt><dd>{money(order.amount, order.currency)}</dd></div>
                </dl>
                <div className="mt-6 space-y-3">
                    <Form data={paid} label="Payment succeeded" className="bg-amber text-bg" />
                    <Form data={failed} label="Payment declined" className="border border-surface-2" />
                </div>
            </Card>
        </Shell>
    );
}
