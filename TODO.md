Inicio:
"Sol y Gabriel" Con un video de nosotros de fondo. DONE

Agregar al costado, en Como Llegar, la ubicacion de la Hacenda las Lilas 
Quizas en cronograma de actividades 
DONE

Cronograma: De costado (?), conviene mas en vertical para Cel DONE

Paleta de colores: #9BAED4, #AEBDCF, #5D7B9F

Cambios en nuevo branch:
    General: que aparezcan un par de fotos (#ref1) DONE

    Pantalla inicial: Foto de nosotros o toma frente a la playa (3 tomas)
    Borrar junto a sus familias, Dejar, Sol & Gabriel y nuestra fecha (mas grande y mas abajo) DONE

    Cuentra regresiva: no changes. Version en celular mas grande DONE

    Carrusel1: Mimetizar margenes top y bot, (anterior min(76vw, 320px), tiles now render up to 440px wide (90vw on mobile) instead of 320px) DONE

    Nuestra historia: una seccion con texto explicando nuestra historia resumida (#ref4)

    Antes de ser novios, primero empezamos siendo muy buenos amigos. Coincidimos en el primer ciclo de la universidad, y aunque nos distanciabamos por las clases y la falta de tiempo, siempre nos encontrabamos para hablarnos sobre nuestras vidas, las mismas que ahora buscamos entrelazar para hoy y siempre. El cariño genuino que nos teniamos el uno al otro creció y evolucionó hasta que dejamos de ser solo amigos.
    
    Collage: Agregar descripcion por foto, y que se pueda ver si se hace click

    Itinerario: Elemento por cada fase de la boda (#ref2). Cada una representarlo por una acuarela bonita del lugar si se puede (#ref3)

    Vestimenta:

    Mesa de regalos:

    RSVP:

    FAQ:

    OJO: puedes usar cualquier foto, solo coloca el espacio para ver la distribucion

Todo list:
    Font: Verificar que fuentes se quieren para titulos y cuerpos de texto
    Regalos: Ver si se puede incorporar pasarela de pagos (Sin envolturas, D'Parte)
    RSVP: Testear base de datos de invitados

## Photo upload section (`/fotos`)

Guests upload wedding photos; Supabase Storage + existing Vercel hosting.

**Decide first**
- [ ] Photos only, or videos too? (free tier: 50 MB/file, 1 GB total; Pro $25/mo = 100 GB)
- [ ] Open to anyone with the link, or only invited guests (reuse guest gating)?
- [ ] Stay on free tier or upgrade to Pro for the wedding weekend?

**Build**
- [ ] Supabase: create public-read bucket `wedding-photos` (allowed types: images, size limit)
- [ ] SQL: `photos` table (path, uploader name, created_at) + storage/insert policies (new file in `supabase/`)
- [ ] Upload straight from browser to Supabase (signed upload URL; Vercel body limit is ~4.5 MB)
- [ ] Client-side resize to ~2000px (canvas) before upload
- [ ] `/fotos` page: upload button + thumbnail grid, full size only on tap
- [ ] Basic abuse protection (file type/size, rate limit or shared album code)
- [ ] Link from main page + QR code for the venue (like `/mesa`)
- [ ] ES/EN strings in `content/`

**After the wedding**
- [ ] Download all photos from the bucket as backup
- [ ] Downgrade/cancel Pro if upgraded

**Alternative (no code):** shared Google Photos album / Drive folder + QR.
