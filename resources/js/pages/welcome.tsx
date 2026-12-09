import { Head, Link, usePage } from '@inertiajs/react';
import {
    Gift,
    MessageCircle,
    Shuffle,
    Users,
    UserX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard, login, register } from '@/routes';

const steps = [
    {
        icon: Users,
        title: 'Agrega participantes',
        description:
            'Registra a cada persona con su número de WhatsApp. Tú decides si tú también participas.',
    },
    {
        icon: UserX,
        title: 'Define restricciones',
        description:
            'Marca qué parejas no deben regalarse entre sí, para que a nadie le toque su pareja.',
    },
    {
        icon: Shuffle,
        title: 'Realiza el sorteo',
        description:
            'Con un clic se asigna automáticamente a quién le regala cada quién, respetando tus reglas.',
    },
    {
        icon: MessageCircle,
        title: 'Avisa por WhatsApp',
        description:
            'Cada participante recibe un mensaje listo para enviar con la fecha, el monto y a quién le regala.',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Sorteo Navideño" />
            <div className="min-h-screen bg-background text-foreground">
                <header className="mx-auto flex w-full max-w-5xl items-center justify-between p-6">
                    <div className="flex items-center gap-2 font-medium">
                        <span className="flex size-8 items-center justify-center rounded-full bg-primary">
                            <Gift className="size-4 text-primary-foreground" />
                        </span>
                        Sorteo Navideño
                    </div>

                    <nav className="flex items-center gap-3 text-sm">
                        {auth.user ? (
                            <Button asChild>
                                <Link href={dashboard()}>Ir a mi panel</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href={login()}>Iniciar sesión</Link>
                                </Button>
                                <Button asChild>
                                    <Link href={register()}>Crear cuenta</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto flex w-full max-w-5xl flex-col items-center gap-20 px-6 pb-24 pt-10 text-center">
                    <section className="flex flex-col items-center gap-6">
                        <span className="text-5xl">🎄🎁🎅</span>
                        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                            Organiza tu intercambio navideño sin
                            complicaciones
                        </h1>
                        <p className="max-w-xl text-lg text-muted-foreground text-balance">
                            Agrega a los participantes, define quién no le
                            puede tocar a quién, sortea en automático y avisa
                            a todos por WhatsApp. Todo en un solo lugar.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                            <Button size="lg" asChild>
                                <Link href={auth.user ? dashboard() : register()}>
                                    {auth.user
                                        ? 'Ir a mi panel'
                                        : 'Crear mi intercambio'}
                                </Link>
                            </Button>
                            {!auth.user && (
                                <Button size="lg" variant="outline" asChild>
                                    <Link href={login()}>
                                        Ya tengo cuenta
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </section>

                    <section className="grid w-full gap-4 sm:grid-cols-2">
                        {steps.map((step) => (
                            <Card key={step.title} className="text-left">
                                <CardContent className="flex items-start gap-4 py-2">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent">
                                        <step.icon className="size-5 text-accent-foreground" />
                                    </span>
                                    <div>
                                        <p className="font-medium">
                                            {step.title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {step.description}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </section>
                </main>
            </div>
        </>
    );
}
