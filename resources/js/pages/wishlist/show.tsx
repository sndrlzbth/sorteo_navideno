import { Head, useForm } from '@inertiajs/react';
import { Gift, Sparkles } from 'lucide-react';
import WishlistController from '@/actions/App/Http/Controllers/WishlistController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import type { Exchange, Participant } from '@/types';
import { formatAmount, formatEventDate } from '@/lib/whatsapp';

export default function WishlistShow({
    participant,
    exchange,
}: {
    participant: Participant;
    exchange: Exchange;
}) {
    const form = useForm({
        wishlist: participant.wishlist ?? '',
    });

    function submit() {
        form.put(WishlistController.update(participant.token).url);
    }

    const isDrawn = exchange.drawn_at !== null;
    const recipient = participant.assigned_to;

    return (
        <>
            <Head title={`Mi deseo · ${exchange.name}`} />

            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-4">
                {isDrawn && recipient && (
                    <Card className="w-full max-w-md border-primary/30">
                        <CardHeader className="items-center text-center">
                            <Sparkles className="size-8 text-primary" />
                            <CardTitle>Te tocó regalarle a:</CardTitle>
                            <CardDescription className="text-base font-medium text-foreground">
                                {recipient.name}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                <span className="text-foreground">
                                    Le gustaría recibir:{' '}
                                </span>
                                {recipient.wishlist || (
                                    <span className="italic">
                                        todavía no lo ha dicho, vuelve a revisar
                                        más adelante
                                    </span>
                                )}
                            </p>
                        </CardContent>
                    </Card>
                )}

                <Card className="w-full max-w-md">
                    <CardHeader className="items-center text-center">
                        <Gift className="size-10 text-primary" />
                        <CardTitle>¡Hola, {participant.name}! 🎄</CardTitle>
                        <CardDescription>
                            Estás en el intercambio «{exchange.name}». Se
                            realizará el{' '}
                            <span>{formatEventDate(exchange.event_date)}</span>{' '}
                            con un monto de {formatAmount(exchange.amount)}.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        <p className="text-sm text-muted-foreground">
                            Cuéntanos qué te gustaría recibir, para que quien te
                            regale tenga una idea.
                        </p>
                        <Textarea
                            rows={4}
                            value={form.data.wishlist}
                            onChange={(e) =>
                                form.setData('wishlist', e.target.value)
                            }
                            placeholder="Ej. Audífonos, un libro, una taza bonita"
                        />
                        <InputError message={form.errors.wishlist} />
                        <Button onClick={submit} disabled={form.processing}>
                            Guardar
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
