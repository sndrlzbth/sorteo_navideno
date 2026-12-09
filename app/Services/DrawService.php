<?php

namespace App\Services;

use App\Exceptions\UnsolvableDrawException;
use App\Models\Exchange;
use App\Models\Participant;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DrawService
{
    /**
     * Realiza el sorteo del intercambio: a cada participante le asigna a
     * quién le tocará regalarle, sin que a nadie le toque regalarse a
     * sí mismo ni a alguien con quien tenga una restricción.
     */
    public function draw(Exchange $exchange): void
    {
        $participants = $exchange->participants()->get();

        if ($participants->count() < 3) {
            throw new UnsolvableDrawException('Se necesitan al menos 3 participantes para poder hacer el sorteo.');
        }

        $forbidden = $this->buildForbiddenMap($exchange, $participants->pluck('id')->all());

        $assignment = $this->findAssignment($participants->pluck('id')->all(), $forbidden);

        if ($assignment === null) {
            throw new UnsolvableDrawException('No fue posible generar el sorteo con las restricciones actuales. Quita alguna restricción e intenta de nuevo.');
        }

        DB::transaction(function () use ($exchange, $assignment) {
            $usedCodes = [];

            foreach ($assignment as $giverId => $recipientId) {
                $code = $this->generateAccessCode($usedCodes);
                $usedCodes[$code] = true;

                $exchange->participants()->whereKey($giverId)->update([
                    'assigned_to_id' => $recipientId,
                    'access_code' => $code,
                    'assignment_viewed_at' => null,
                ]);
            }

            $exchange->drawn_at = Carbon::now();
            $exchange->save();
        });
    }

    /**
     * Deshace el sorteo para poder repetirlo (por ejemplo si se agregó
     * o quitó un participante después de haberlo corrido).
     */
    public function reset(Exchange $exchange): void
    {
        DB::transaction(function () use ($exchange) {
            $exchange->participants()->update([
                'assigned_to_id' => null,
                'access_code' => null,
                'assignment_viewed_at' => null,
            ]);
            $exchange->drawn_at = null;
            $exchange->save();
        });
    }

    /**
     * Genera un código de acceso nuevo para un participante (por ejemplo si
     * perdió el mensaje o ya consumió su única vista), sin tocar el resto
     * del sorteo.
     */
    public function resetAccess(Participant $participant): void
    {
        $participant->access_code = $this->generateAccessCode([]);
        $participant->assignment_viewed_at = null;
        $participant->save();
    }

    /**
     * @param  array<string, bool>  $usedCodes
     */
    private function generateAccessCode(array $usedCodes): string
    {
        do {
            $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        } while (isset($usedCodes[$code]));

        return $code;
    }

    /**
     * @param  array<int>  $participantIds
     * @return array<int, array<int, bool>> mapa participant_id => set de ids prohibidos
     */
    private function buildForbiddenMap(Exchange $exchange, array $participantIds): array
    {
        $forbidden = [];

        foreach ($participantIds as $id) {
            $forbidden[$id] = [$id => true];
        }

        foreach ($exchange->exclusions()->get() as $exclusion) {
            $a = $exclusion->participant_one_id;
            $b = $exclusion->participant_two_id;
            $forbidden[$a][$b] = true;
            $forbidden[$b][$a] = true;
        }

        return $forbidden;
    }

    /**
     * Backtracking aleatorizado: a cada participante (en orden aleatorio)
     * se le intenta asignar un destinatario aleatorio entre los que no
     * están prohibidos ni ya ocupados. Si una rama no tiene salida, se
     * retrocede y se prueba otra combinación.
     *
     * @param  array<int>  $participantIds
     * @param  array<int, array<int, bool>>  $forbidden
     * @return array<int, int>|null participant_id => assigned_to_id
     */
    private function findAssignment(array $participantIds, array $forbidden): ?array
    {
        $givers = $participantIds;
        shuffle($givers);

        $assignment = [];
        $usedRecipients = [];

        if ($this->backtrack($givers, 0, $forbidden, $assignment, $usedRecipients)) {
            return $assignment;
        }

        return null;
    }

    /**
     * @param  array<int>  $givers
     * @param  array<int, array<int, bool>>  $forbidden
     * @param  array<int, int>  $assignment
     * @param  array<int, bool>  $usedRecipients
     */
    private function backtrack(
        array $givers,
        int $index,
        array $forbidden,
        array &$assignment,
        array &$usedRecipients
    ): bool {
        if ($index === count($givers)) {
            return true;
        }

        $giver = $givers[$index];

        $candidates = array_filter(
            $givers,
            fn (int $candidate) => ! isset($usedRecipients[$candidate]) && ! isset($forbidden[$giver][$candidate])
        );

        shuffle($candidates);

        foreach ($candidates as $candidate) {
            $assignment[$giver] = $candidate;
            $usedRecipients[$candidate] = true;

            if ($this->backtrack($givers, $index + 1, $forbidden, $assignment, $usedRecipients)) {
                return true;
            }

            unset($assignment[$giver], $usedRecipients[$candidate]);
        }

        return false;
    }
}
