# Lior Joyería — tienda online

Tienda virtual de Lior (reemplaza el sitio hecho en Canva). Incluye catálogo,
carrito, pago en línea con Mercado Pago, pedidos por WhatsApp/Yape/Plin, y un
panel de administrador para editar todo sin tocar código.

El sitio **funciona de inmediato** con un catálogo de muestra (los 113
productos originales) aunque no configures nada. Para poder **guardar
cambios** desde el panel de administrador necesitas conectar una base de
datos gratuita (Supabase) — son ~10 minutos, un solo pago: **nada, es gratis**.

## 1. Probar en tu computadora

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

## 2. Conectar la base de datos (Supabase, gratis)

1. Crea una cuenta en [supabase.com](https://supabase.com) y un proyecto nuevo (elige la región más cercana a Perú, ej. São Paulo).
2. Ve a **SQL Editor** → **New query**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y ejecútalo (▶ Run).
3. Repite el paso con [`supabase/seed.sql`](supabase/seed.sql) — esto carga los 113 productos originales, las categorías y las preguntas frecuentes.
4. Ve a **Storage** → **New bucket** → nombre `products` → activa **Public bucket** → Create. Ahí se guardarán las fotos que subas desde el panel.
5. Ve a **Authentication** → **Users** → **Add user** y crea tu usuario administrador (tu correo y una contraseña). Con eso ya puedes entrar a `/admin`.
6. Ve a **Project Settings** → **API** y copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (secreta, no la compartas)
7. Copia `.env.example` como `.env.local` y pega esos tres valores.
8. Reinicia `npm run dev`. Ya puedes entrar a `/admin` con tu usuario y editar productos, categorías, textos y preguntas frecuentes.

## 3. Conectar Mercado Pago

El pago con tarjeta es **opcional**: mientras no lo configures, el botón de
Mercado Pago muestra un aviso y el cliente igual puede comprar coordinando
por WhatsApp con Yape/Plin (como ya lo hacen hoy).

1. Entra a tu cuenta de Mercado Pago → [Tus integraciones](https://www.mercadopago.com.pe/developers/panel) → **Crear aplicación**.
2. Copia las **credenciales de producción** (o usa primero las de *prueba* para probar sin cobrar de verdad):
   - `Access Token` → `MERCADOPAGO_ACCESS_TOKEN`
   - `Public Key` → `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY`
3. Agrégalas a `.env.local` (y a las variables de entorno de tu hosting cuando publiques el sitio).

### ¿Quién paga la comisión de Mercado Pago?

Ustedes no pagan nada extra: el sitio agrega automáticamente un **cargo de
procesamiento** (5% por defecto) sobre el total cuando el cliente paga con
Mercado Pago, visible antes de confirmar. Puedes ajustar ese porcentaje en
`/admin/configuracion` para que cubra exactamente la comisión que cobra
Mercado Pago en tu cuenta. Los pagos por WhatsApp/Yape/Plin siguen sin
ningún cargo extra, igual que antes.

## 4. Publicar el sitio (Vercel, gratis)

1. Sube este proyecto a un repositorio de GitHub.
2. Entra a [vercel.com](https://vercel.com), **Add New Project**, importa el repositorio.
3. En **Environment Variables** pega las mismas variables de tu `.env.local`, y agrega `NEXT_PUBLIC_SITE_URL` con tu dominio final (ej. `https://liorjoyeria.vercel.app` o tu dominio propio).
4. Deploy. Cada vez que edites el catálogo desde `/admin` los cambios se ven al instante, sin volver a publicar nada.

## Estructura del proyecto

- `src/app/(site)` — tienda pública (inicio, categorías, producto, checkout).
- `src/app/admin` — panel de administrador (protegido, requiere iniciar sesión).
- `src/app/api/mercadopago` — creación de preferencias de pago y webhook de confirmación.
- `src/lib/data.ts` — capa de datos: usa Supabase si está configurado, si no usa `src/data/seed-data.ts`.
- `supabase/schema.sql` / `supabase/seed.sql` — base de datos y catálogo original, listos para copiar y pegar.

## Notas

- Las fotos de los 113 productos originales no se pudieron extraer del sitio
  de Canva (usa `<canvas>`, no imágenes normales). Súbelas desde
  `/admin/productos` cuando las tengas; mientras tanto se muestra un
  marcador de posición.
- El WhatsApp (943 050 080) e Instagram (@lior.joyas) del sitio original se
  mantienen como método de contacto y pedidos personalizados, editables
  desde `/admin/configuracion`.
