import { Head, Link, useForm } from '@inertiajs/react';
import { Gift, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import ExchangeController from '@/actions/App/Http/Controllers/ExchangeController';
import { DatePicker } from '@/components/date-picker';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { dashboard } from '@/routes';
import type { Exchange } from '@/types';
import { formatAmount, formatEventDate } from '@/lib/whatsapp';

export default function Dashboard({ exchanges }: { exchanges: Exchange[] }) {
    const [open, setOpen] = useState(false);

    const form = useForm({
        name: '',
        event_date: '',
        amount: '',
        host_participates: true,
        host_phone: '',
    });

    function submit() {
        form.post(ExchangeController.store().url, {
            onSuccess: () => {
                setOpen(false);
                form.reset();
            },
        });
    }

    return (
        <>
            <Head title="Mis intercambios" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Mis intercambios navideños"
                        description="Crea un intercambio, agrega a los participantes y realiza el sorteo."
                    />

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="size-4" />
                                Nuevo intercambio
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Nuevo intercambio</DialogTitle>
                                <DialogDescription>
                                    Define los datos generales. Luego podrás
                                    agregar participantes.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid gap-4 py-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">
                                        Nombre del intercambio
                                    </Label>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData('name', e.target.value)
                                        }
                                        placeholder="Ej. Intercambio familia Pérez 2026"
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="event_date">
                                        Fecha del intercambio
                                    </Label>
                                    <DatePicker
                                        id="event_date"
                                        value={form.data.event_date}
                                        onChange={(value) =>
                                            form.setData('event_date', value)
                                        }
                                    />
                                    <InputError
                                        message={form.errors.event_date}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="amount">
                                        Monto del regalo (MXN)
                                    </Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.amount}
                                        onChange={(e) =>
                                            form.setData(
                                                'amount',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="300"
                                    />
                                    <InputError message={form.errors.amount} />
                                </div>

                                <div className="flex items-center justify-between rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="host_participates">
                                            Yo también participo
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Te incluimos como un participante
                                            más del sorteo.
                                        </p>
                                    </div>
                                    <Switch
                                        id="host_participates"
                                        checked={form.data.host_participates}
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                'host_participates',
                                                checked,
                                            )
                                        }
                                    />
                                </div>

                                {form.data.host_participates && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="host_phone">
                                            Tu número de WhatsApp
                                        </Label>
                                        <Input
                                            id="host_phone"
                                            value={form.data.host_phone}
                                            onChange={(e) =>
                                                form.setData(
                                                    'host_phone',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="+52 1 55 1234 5678"
                                        />
                                        <InputError
                                            message={form.errors.host_phone}
                                        />
                                    </div>
                                )}
                            </div>

                            <DialogFooter>
                                <Button
                                    onClick={submit}
                                    disabled={form.processing}
                                >
                                    Crear intercambio
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                {exchanges.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
                            <Gift className="size-10 text-primary" />
                            <p>Todavía no tienes ningún intercambio creado.</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {exchanges.map((exchange) => (
                            <Link
                                key={exchange.id}
                                href={ExchangeController.show(exchange.id)}
                            >
                                <Card className="h-full transition-colors hover:border-primary/50">
                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle>
                                                {exchange.name}
                                            </CardTitle>
                                            {exchange.drawn_at ? (
                                                <Badge variant="secondary">
                                                    Sorteo realizado
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    Pendiente
                                                </Badge>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                                        <p>
                                            {formatEventDate(
                                                exchange.event_date,
                                            )}
                                        </p>
                                        <p>{formatAmount(exchange.amount)}</p>
                                        <p className="flex items-center gap-1">
                                            <Users className="size-4" />
                                            {exchange.participants_count ??
                                                0}{' '}
                                            participantes
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
