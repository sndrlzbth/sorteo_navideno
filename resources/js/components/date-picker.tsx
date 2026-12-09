import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export function DatePicker({
    value,
    onChange,
    id,
}: {
    value?: string;
    onChange: (value: string) => void;
    id?: string;
}) {
    const [open, setOpen] = useState(false);
    const date = value ? parseISO(value.slice(0, 10)) : undefined;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    className={cn(
                        'w-full justify-start text-left font-normal',
                        !date && 'text-muted-foreground',
                    )}
                >
                    <CalendarIcon className="mr-2 size-4" />
                    {date
                        ? format(date, "d 'de' MMMM 'de' yyyy", { locale: es })
                        : 'Elige una fecha'}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={date}
                    defaultMonth={date}
                    onSelect={(selected) => {
                        if (!selected) return;
                        onChange(format(selected, 'yyyy-MM-dd'));
                        setOpen(false);
                    }}
                    locale={es}
                    autoFocus
                />
            </PopoverContent>
        </Popover>
    );
}
