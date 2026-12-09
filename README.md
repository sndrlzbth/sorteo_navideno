# 🎄 Sorteo Navideño

App para organizar un intercambio de regalos navideño: registra participantes,
define restricciones (quién no le puede tocar a quién), realiza el sorteo
automáticamente y avisa a cada quien por WhatsApp.

## Stack

- **Backend:** Laravel 13 + SQLite
- **Frontend:** Inertia.js + React 19 + TypeScript
- **UI:** Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com) (estilo "new-york")
- **Auth:** Laravel Fortify (registro/login del anfitrión)
- **Rutas tipadas:** Laravel Wayfinder (genera helpers TS a partir de las rutas/controladores PHP)

## Cómo funciona

1. El anfitrión se registra (nombre, correo, contraseña) e indica si él también
   participará en el intercambio.
2. Desde el panel de cada intercambio agrega al resto de los participantes
   (nombre + número de WhatsApp).
3. Opcionalmente, el anfitrión puede escribir directamente qué le gustaría
   recibir a cada quien, o enviarle su link personal (`/i/{token}`) para que
   la persona lo escriba ella misma.
4. Se define la fecha del intercambio y el monto del regalo.
5. En la pestaña **Restricciones** se pueden marcar parejas de personas que
   no deben regalarse entre sí (por ejemplo, una pareja) — y nadie puede
   quedar asignado a sí mismo.
6. Al dar clic en **Realizar sorteo**, el backend calcula una asignación
   válida (ver `app/Services/DrawService.php`): es un backtracking
   aleatorizado que evita autoasignaciones y respeta todas las restricciones.
   Si las restricciones hacen imposible el sorteo, se muestra un aviso para
   ajustarlas.
7. Por cada participante se generan dos botones que abren WhatsApp
   (`wa.me`) con el mensaje ya redactado: uno para avisarle del intercambio
   (con su link para anotar su deseo) y, tras el sorteo, otro con el nombre
   de a quién le toca regalarle y qué le gustaría recibir.

No se usa ninguna API de pago de WhatsApp (Twilio/Meta): los mensajes se
mandan abriendo WhatsApp con el texto prellenado, así que el anfitrión da
clic en "enviar" uno por uno.

## Requisitos

- PHP 8.4+, Composer
- Node 20+ y npm
- SQLite3

## Instalación

```bash
composer install
cp .env.example .env   # si no existe ya
php artisan key:generate
php artisan migrate
npm install
```

## Correr en desarrollo

```bash
composer run dev
```

Esto levanta a la vez el servidor de Laravel (`http://127.0.0.1:8000`) y
Vite en modo desarrollo. Abre esa URL, crea una cuenta y empieza a armar tu
intercambio.

## Estructura relevante

```
app/Models/{Exchange,Participant,Exclusion}.php   Dominio del intercambio
app/Services/DrawService.php                      Algoritmo del sorteo
app/Http/Controllers/{Exchange,Participant,Exclusion,Wishlist}Controller.php
resources/js/pages/dashboard.tsx                  Lista y alta de intercambios
resources/js/pages/exchanges/show.tsx             Panel principal (participantes, restricciones, sorteo, WhatsApp)
resources/js/pages/wishlist/show.tsx              Página pública para anotar el deseo (/i/{token})
```

## Base de datos

Usa SQLite (`database/database.sqlite`) para mantener todo simple y sin
dependencias externas. Si despliegas en un proveedor con sistema de
archivos efímero (como Railway sin volumen), recuerda montar un volumen
persistente para ese archivo o cambiar a MySQL/Postgres.
