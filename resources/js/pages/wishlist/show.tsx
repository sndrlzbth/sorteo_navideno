import { Head, useForm } from '@inertiajs/react';
import { Camera, Gift, Lock, Sparkles } from 'lucide-react';
import WishlistController from '@/actions/App/Http/Controllers/WishlistController';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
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

type Revealed = {
    name: string | null;
    wishlist: string | null;
};

export default function WishlistShow({
    participant,
    exchange,
    canReveal,
    alreadyViewed,
    revealed,
}: {
    participant: Participant;
    exchange: Exchange;
    canReveal: boolean;
    alreadyViewed: boolean;
    revealed?: Revealed;
}) {
    const wishlistForm = useForm({
        wishlist: participant.wishlist ?? '',
    });

    const revealForm = useForm({
        code: '',
    });

    function submitWishlist() {
        wishlistForm.put(WishlistController.update(participant.token).url);
    }

    function submitReveal() {
        revealForm.post(WishlistController.reveal(participant.token).url, {
            preserveScroll: true,
            onSuccess: () => revealForm.reset(),
        });
    }

    return (
        <>
            <Head title={`Mi deseo · ${exchange.name}`} />

            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-4">
                {revealed && (
                    <Card className="w-full max-w-md border-primary/40">
                        <CardHeader className="items-center text-center">
                            <Sparkles className="size-8 text-primary" />
                            <CardTitle>Te tocó regalarle a:</CardTitle>
                            <CardDescription className="text-lg font-medium text-foreground">
                                {revealed.name}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            <p className="text-sm text-muted-foreground">
                                <span className="text-foreground">
                                    Le gustaría recibir:{' '}
                                </span>
                                {revealed.wishlist || (
                                    <span className="italic">
                                        todavía no lo ha dicho, pregúntale
                                        directamente
                                    </span>
                                )}
                            </p>
                            <div className="flex items-center gap-2 rounded-lg bg-accent p-3 text-sm text-accent-foreground">
                                <Camera className="size-4 shrink-0" />
                                Tómale captura a esto — no vas a poder ver esta
                                página de nuevo.
                            </div>
                        </CardContent>
                    </Card>
                )}

                {!revealed && alreadyViewed && (
                    <Card className="w-full max-w-md">
                        <CardHeader className="items-center text-center">
                            <Lock className="size-8 text-muted-foreground" />
                            <CardTitle>Ya revelaste tu asignación</CardTitle>
                            <CardDescription>
                                Por seguridad solo se puede ver una vez. Si no
                                alcanzaste a guardarla, pídele a quien organiza
                                el intercambio que te genere un código nuevo.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                )}

                {!revealed && canReveal && (
                    <Card className="w-full max-w-md border-primary/40">
                        <CardHeader className="items-center text-center">
                            <Sparkles className="size-8 text-primary" />
                            <CardTitle>¡Ya se hizo el sorteo! 🎉</CardTitle>
                            <CardDescription>
                                Ingresa el código de 6 dígitos que te mandamos
                                por WhatsApp para ver a quién le toca regalarle.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4">
                            <InputOTP
                                maxLength={6}
                                value={revealForm.data.code}
                                onChange={(value) =>
                                    revealForm.setData('code', value)
                                }
                            >
                                <InputOTPGroup>
                                    {Array.from({ length: 6 }).map((_, i) => (
                                        <InputOTPSlot key={i} index={i} />
                                    ))}
                                </InputOTPGroup>
                            </InputOTP>
                            <InputError message={revealForm.errors.code} />
                            <Button
                                onClick={submitReveal}
                                disabled={
                                    revealForm.processing ||
                                    revealForm.data.code.length !== 6
                                }
                                className="w-full"
                            >
                                Ver a quién le toca regalarle
                            </Button>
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
                            value={wishlistForm.data.wishlist}
                            onChange={(e) =>
                                wishlistForm.setData('wishlist', e.target.value)
                            }
                            placeholder="Ej. Audífonos, un libro, una taza bonita"
                        />
                        <InputError message={wishlistForm.errors.wishlist} />
                        <Button
                            onClick={submitWishlist}
                            disabled={wishlistForm.processing}
                        >
                            Guardar
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
