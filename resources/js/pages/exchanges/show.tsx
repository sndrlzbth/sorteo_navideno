import { Head, router, useForm } from '@inertiajs/react';
import {
    CalendarDays,
    Gift,
    KeyRound,
    MessageCircle,
    Pencil,
    Plus,
    Shuffle,
    Trash2,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import ExchangeController from '@/actions/App/Http/Controllers/ExchangeController';
import ExclusionController from '@/actions/App/Http/Controllers/ExclusionController';
import ParticipantController from '@/actions/App/Http/Controllers/ParticipantController';
import WishlistController from '@/actions/App/Http/Controllers/WishlistController';
import { DatePicker } from '@/components/date-picker';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { dashboard } from '@/routes';
import type { Exchange, Participant } from '@/types';
import { formatAmount, formatEventDate, whatsappUrl } from '@/lib/whatsapp';

function buildInviteMessage(exchange: Exchange, participant: Participant) {
    const wishlistUrl =
        window.location.origin + WishlistController.show(participant.token).url;

    return (
        `¡Hola ${participant.name}! 🎄🎁 Ya estás en el intercambio navideño "${exchange.name}". ` +
        `Se realizará el ${formatEventDate(exchange.event_date)} y el monto del regalo es de ${formatAmount(exchange.amount)}. ` +
        `Entra aquí y cuéntanos qué te gustaría recibir: ${wishlistUrl}`
    );
}

function buildResultMessage(exchange: Exchange, participant: Participant) {
    const wishlistUrl =
        window.location.origin + WishlistController.show(participant.token).url;

    return (
        `¡Hola ${participant.name}! 🎅 Ya se hizo el sorteo de "${exchange.name}".\n\n` +
        `Entra aquí para ver a quién le toca regalarle:\n${wishlistUrl}\n\n` +
        `Tu código de acceso es:\n${participant.access_code}\n\n` +
        `Solo lo puedes ver una vez, ¡toma captura en cuanto te salga! ` +
        `Recuerda: el intercambio es el ${formatEventDate(exchange.event_date)} y el monto es de ${formatAmount(exchange.amount)}. ¡Feliz Navidad! 🎄🎁`
    );
}

export default function ShowExchange({ exchange }: { exchange: Exchange }) {
    const participants = exchange.participants ?? [];
    const exclusions = exchange.exclusions ?? [];
    const isDrawn = exchange.drawn_at !== null;
    const allWishlistsFilled =
        participants.length > 0 && participants.every((p) => p.wishlist);

    const [editOpen, setEditOpen] = useState(false);
    const [addOpen, setAddOpen] = useState(false);
    const [editingParticipant, setEditingParticipant] =
        useState<Participant | null>(null);

    const editForm = useForm({
        name: exchange.name,
        event_date: exchange.event_date.slice(0, 10),
        amount: exchange.amount,
    });

    const addForm = useForm({
        name: '',
        phone: '',
        wishlist: '',
    });

    const participantForm = useForm({
        name: '',
        phone: '',
        wishlist: '',
    });

    const exclusionForm = useForm({
        participant_one_id: '',
        participant_two_id: '',
    });

    function submitEdit() {
        editForm.put(ExchangeController.update(exchange.id).url, {
            onSuccess: () => setEditOpen(false),
        });
    }

    function submitAdd() {
        addForm.post(ParticipantController.store(exchange.id).url, {
            onSuccess: () => {
                setAddOpen(false);
                addForm.reset();
            },
        });
    }

    function openEditParticipant(participant: Participant) {
        setEditingParticipant(participant);
        participantForm.setData({
            name: participant.name,
            phone: participant.phone,
            wishlist: participant.wishlist ?? '',
        });
    }

    function submitEditParticipant() {
        if (!editingParticipant) return;

        participantForm.put(
            ParticipantController.update(editingParticipant.id).url,
            { onSuccess: () => setEditingParticipant(null) },
        );
    }

    function deleteParticipant(participant: Participant) {
        router.delete(ParticipantController.destroy(participant.id).url);
    }

    function submitExclusion() {
        exclusionForm.post(ExclusionController.store(exchange.id).url, {
            onSuccess: () => exclusionForm.reset(),
        });
    }

    function deleteExclusion(exclusionId: number) {
        router.delete(ExclusionController.destroy(exclusionId).url);
    }

    function runDraw() {
        router.post(ExchangeController.draw(exchange.id).url);
    }

    function undoDraw() {
        router.post(ExchangeController.resetDraw(exchange.id).url);
    }

    function deleteExchange() {
        router.delete(ExchangeController.destroy(exchange.id).url);
    }

    function resetAccess(participant: Participant) {
        router.post(ParticipantController.resetAccess(participant.id).url);
    }

    return (
        <>
            <Head title={exchange.name} />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title={exchange.name} />

                    <div className="flex gap-2">
                        <Dialog open={editOpen} onOpenChange={setEditOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Pencil className="size-4" />
                                    Editar
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        Editar intercambio
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-name">
                                            Nombre
                                        </Label>
                                        <Input
                                            id="edit-name"
                                            value={editForm.data.name}
                                            onChange={(e) =>
                                                editForm.setData(
                                                    'name',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={editForm.errors.name}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Fecha</Label>
                                        <DatePicker
                                            value={editForm.data.event_date}
                                            onChange={(value) =>
                                                editForm.setData(
                                                    'event_date',
                                                    value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={editForm.errors.event_date}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-amount">
                                            Monto (MXN)
                                        </Label>
                                        <Input
                                            id="edit-amount"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={editForm.data.amount}
                                            onChange={(e) =>
                                                editForm.setData(
                                                    'amount',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={editForm.errors.amount}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={submitEdit}>
                                        Guardar
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Trash2 className="size-4" />
                                    Eliminar
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        ¿Eliminar este intercambio?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Se eliminarán también todos sus
                                        participantes y restricciones. Esta
                                        acción no se puede deshacer.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        Cancelar
                                    </AlertDialogCancel>
                                    <AlertDialogAction onClick={deleteExchange}>
                                        Eliminar
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardContent className="flex items-center gap-3 py-4">
                            <CalendarDays className="size-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Fecha
                                </p>
                                <p className="text-sm font-medium">
                                    {formatEventDate(exchange.event_date)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="flex items-center gap-3 py-4">
                            <Wallet className="size-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Monto
                                </p>
                                <p className="text-sm font-medium">
                                    {formatAmount(exchange.amount)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="flex items-center justify-between gap-3 py-4">
                            <div className="flex items-center gap-3">
                                <Gift className="size-5 text-primary" />
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Sorteo
                                    </p>
                                    <p className="text-sm font-medium">
                                        {isDrawn
                                            ? 'Realizado'
                                            : `Pendiente (${participants.length} participantes)`}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                        <p className="text-sm text-muted-foreground">
                            {isDrawn && !allWishlistsFilled
                                ? 'El sorteo ya se realizó, pero falta que algunos participantes digan qué quieren antes de poder avisarles a quién le toca regalar.'
                                : isDrawn
                                  ? 'El sorteo ya se realizó. Puedes avisar a cada participante por WhatsApp.'
                                  : 'Se necesitan al menos 3 participantes para poder sortear.'}
                        </p>
                        <div className="flex gap-2">
                            {isDrawn && (
                                <Button variant="outline" onClick={undoDraw}>
                                    Deshacer sorteo
                                </Button>
                            )}
                            <Button
                                onClick={runDraw}
                                disabled={participants.length < 3}
                            >
                                <Shuffle className="size-4" />
                                {isDrawn
                                    ? 'Volver a sortear'
                                    : 'Realizar sorteo'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Tabs defaultValue="participants">
                    <TabsList>
                        <TabsTrigger value="participants">
                            Participantes
                        </TabsTrigger>
                        <TabsTrigger value="exclusions">
                            Restricciones
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value="participants"
                        className="flex flex-col gap-4"
                    >
                        <div className="flex justify-end">
                            <Dialog open={addOpen} onOpenChange={setAddOpen}>
                                <DialogTrigger asChild>
                                    <Button size="sm">
                                        <Plus className="size-4" />
                                        Agregar participante
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>
                                            Nuevo participante
                                        </DialogTitle>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="add-name">
                                                Nombre
                                            </Label>
                                            <Input
                                                id="add-name"
                                                value={addForm.data.name}
                                                onChange={(e) =>
                                                    addForm.setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={addForm.errors.name}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="add-phone">
                                                WhatsApp
                                            </Label>
                                            <Input
                                                id="add-phone"
                                                value={addForm.data.phone}
                                                onChange={(e) =>
                                                    addForm.setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="+52 1 55 1234 5678"
                                            />
                                            <InputError
                                                message={addForm.errors.phone}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="add-wishlist">
                                                Qué le gustaría recibir
                                                (opcional)
                                            </Label>
                                            <Textarea
                                                id="add-wishlist"
                                                rows={3}
                                                value={addForm.data.wishlist}
                                                onChange={(e) =>
                                                    addForm.setData(
                                                        'wishlist',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Ej. Audífonos, un libro, una taza bonita"
                                            />
                                            <InputError
                                                message={
                                                    addForm.errors.wishlist
                                                }
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={submitAdd}>
                                            Agregar
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>

                        {participants.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                Todavía no has agregado participantes.
                            </p>
                        )}

                        {participants.map((participant) => (
                            <Card key={participant.id}>
                                <CardContent className="flex flex-col gap-3 py-4">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium">
                                                    {participant.name}
                                                </p>
                                                {participant.is_host && (
                                                    <Badge variant="secondary">
                                                        Anfitrión
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {participant.phone}
                                            </p>
                                        </div>

                                        <div className="flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                onClick={() =>
                                                    openEditParticipant(
                                                        participant,
                                                    )
                                                }
                                            >
                                                <Pencil className="size-4" />
                                            </Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>
                                                            ¿Eliminar a{' '}
                                                            {participant.name}?
                                                        </AlertDialogTitle>
                                                        {isDrawn && (
                                                            <AlertDialogDescription>
                                                                El sorteo ya se
                                                                realizó, si lo
                                                                quitas se
                                                                reiniciará y
                                                                tendrás que
                                                                volver a
                                                                sortear.
                                                            </AlertDialogDescription>
                                                        )}
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>
                                                            Cancelar
                                                        </AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() =>
                                                                deleteParticipant(
                                                                    participant,
                                                                )
                                                            }
                                                        >
                                                            Eliminar
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </div>

                                    <p className="text-sm">
                                        <span className="text-muted-foreground">
                                            Quiere recibir:{' '}
                                        </span>
                                        {participant.wishlist || (
                                            <span className="text-muted-foreground italic">
                                                sin especificar
                                            </span>
                                        )}
                                    </p>

                                    {isDrawn && participant.assigned_to && (
                                        <p className="text-sm">
                                            <span className="text-muted-foreground">
                                                Le regala a:{' '}
                                            </span>
                                            <span className="font-medium">
                                                {participant.assigned_to.name}
                                            </span>
                                        </p>
                                    )}

                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <a
                                                href={whatsappUrl(
                                                    participant.phone,
                                                    buildInviteMessage(
                                                        exchange,
                                                        participant,
                                                    ),
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <MessageCircle className="size-4" />
                                                Avisar por WhatsApp
                                            </a>
                                        </Button>

                                        {isDrawn && participant.access_code && (
                                            <Button
                                                size="sm"
                                                disabled={!allWishlistsFilled}
                                                asChild={allWishlistsFilled}
                                            >
                                                {allWishlistsFilled ? (
                                                    <a
                                                        href={whatsappUrl(
                                                            participant.phone,
                                                            buildResultMessage(
                                                                exchange,
                                                                participant,
                                                            ),
                                                        )}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <Gift className="size-4" />
                                                        Enviar a quién le regala
                                                    </a>
                                                ) : (
                                                    <>
                                                        <Gift className="size-4" />
                                                        Enviar a quién le regala
                                                    </>
                                                )}
                                            </Button>
                                        )}

                                        {isDrawn && participant.access_code && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    resetAccess(participant)
                                                }
                                                title="Generarle un código nuevo (por ejemplo si perdió el mensaje o ya vio su código)"
                                            >
                                                <KeyRound className="size-4" />
                                                Reiniciar código
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>

                    <TabsContent
                        value="exclusions"
                        className="flex flex-col gap-4"
                    >
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Agregar restricción
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3">
                                <p className="text-sm text-muted-foreground">
                                    Elige dos personas que no deben regalarse
                                    entre sí (por ejemplo, una pareja).
                                </p>
                                <div className="flex flex-wrap items-end gap-2">
                                    <div className="grid gap-1.5">
                                        <Label>Persona 1</Label>
                                        <Select
                                            value={
                                                exclusionForm.data
                                                    .participant_one_id
                                            }
                                            onValueChange={(value) =>
                                                exclusionForm.setData(
                                                    'participant_one_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="w-48">
                                                <SelectValue placeholder="Elige a alguien" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {participants.map((p) => (
                                                    <SelectItem
                                                        key={p.id}
                                                        value={String(p.id)}
                                                    >
                                                        {p.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label>Persona 2</Label>
                                        <Select
                                            value={
                                                exclusionForm.data
                                                    .participant_two_id
                                            }
                                            onValueChange={(value) =>
                                                exclusionForm.setData(
                                                    'participant_two_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="w-48">
                                                <SelectValue placeholder="Elige a alguien" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {participants
                                                    .filter(
                                                        (p) =>
                                                            String(p.id) !==
                                                            exclusionForm.data
                                                                .participant_one_id,
                                                    )
                                                    .map((p) => (
                                                        <SelectItem
                                                            key={p.id}
                                                            value={String(p.id)}
                                                        >
                                                            {p.name}
                                                        </SelectItem>
                                                    ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Button
                                        onClick={submitExclusion}
                                        disabled={
                                            !exclusionForm.data
                                                .participant_one_id ||
                                            !exclusionForm.data
                                                .participant_two_id
                                        }
                                    >
                                        Agregar
                                    </Button>
                                </div>
                                <InputError
                                    message={
                                        exclusionForm.errors
                                            .participant_one_id ||
                                        exclusionForm.errors.participant_two_id
                                    }
                                />
                            </CardContent>
                        </Card>

                        {exclusions.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No hay restricciones configuradas.
                            </p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {exclusions.map((exclusion) => (
                                    <div
                                        key={exclusion.id}
                                        className="flex items-center justify-between rounded-lg border p-3"
                                    >
                                        <p className="text-sm">
                                            <span className="font-medium">
                                                {
                                                    exclusion.participant_one
                                                        ?.name
                                                }
                                            </span>{' '}
                                            y{' '}
                                            <span className="font-medium">
                                                {
                                                    exclusion.participant_two
                                                        ?.name
                                                }
                                            </span>{' '}
                                            no se pueden regalar entre sí
                                        </p>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={() =>
                                                deleteExclusion(exclusion.id)
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            <Dialog
                open={editingParticipant !== null}
                onOpenChange={(open) => !open && setEditingParticipant(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Editar participante</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-p-name">Nombre</Label>
                            <Input
                                id="edit-p-name"
                                value={participantForm.data.name}
                                onChange={(e) =>
                                    participantForm.setData(
                                        'name',
                                        e.target.value,
                                    )
                                }
                            />
                            <InputError message={participantForm.errors.name} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="edit-p-phone">WhatsApp</Label>
                            <Input
                                id="edit-p-phone"
                                value={participantForm.data.phone}
                                onChange={(e) =>
                                    participantForm.setData(
                                        'phone',
                                        e.target.value,
                                    )
                                }
                            />
                            <InputError
                                message={participantForm.errors.phone}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="edit-p-wishlist">
                                Qué le gustaría recibir
                            </Label>
                            <Textarea
                                id="edit-p-wishlist"
                                rows={3}
                                value={participantForm.data.wishlist}
                                onChange={(e) =>
                                    participantForm.setData(
                                        'wishlist',
                                        e.target.value,
                                    )
                                }
                            />
                            <InputError
                                message={participantForm.errors.wishlist}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={submitEditParticipant}>Guardar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ShowExchange.layout = (props: { exchange: Exchange }) => ({
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        {
            title: props.exchange.name,
            href: ExchangeController.show(props.exchange.id),
        },
    ],
});
