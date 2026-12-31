# Aksh Packtech: packaging machinery website demo

Next.js + Tailwind demo site for a packaging machine manufacturer. No backend, no database. Every page is built as static HTML.

## Chalane ka tareeka

```
npm install
npm run dev
```

Phir browser me http://localhost:3000 kholo.

Live karne ke liye: project ko GitHub par daalo aur Vercel me import karo. Koi setting nahi badalni.

## Naye client ke liye kya badalna hai

Sab kuch ek hi file me hai: `lib/site.ts`

| Kya | Kahan |
| --- | --- |
| Company ka naam, phone, WhatsApp number, address, email | `company` |
| Machines: naam, model, speed, specs, options | `machines` |
| Industries wali list | `industries` |
| "Follow one pouch" ke 4 station | `stations` |
| Sawal-jawab | `faqs` |

WhatsApp number `company.whatsapp` me country code ke saath likho, plus ke bina (jaise `919876543210`). Saare "Get a quote" button aur enquiry form isi number par khulte hain.

## Machine ki images aur hero video

Machines aur packs ki images `public/renders/` me hain, aur hero ka chalta hua video `public/hero/loop.mp4` me. Ye sab Blender ke Cycles render engine se bane hain: asli steel, glass, soft shadow aur studio lighting ke saath.

Client ki asli photo ya video aaye to:

1. Photo ka background hatao (transparent PNG ya WebP) aur usi naam se `public/renders/` me daal do, jaise `vffs.webp`. Code me kuch nahi badalna.
2. Hero ke liye client ki machine ka 5 se 10 second ka video `public/hero/loop.mp4` ki jagah rakh do, aur uska ek frame `poster.jpg` ke naam se.

3D models `lib/models.ts` me code se bane hain. Naya render nikaalna ho to:

1. `/studio?kind=vffs&export=1` model ko GLB file me badalta hai.
2. `tools/blender_render.py` us GLB ko Blender me kholta hai, asli materials aur lights lagata hai aur render karta hai. Iske liye Python me `pip install bpy` chahiye, aur script ke upar likhe folder ke raaste apne hisaab se badalne honge.

"Built like the plant" section me machine scroll par ghoomti hai. Uske 24 frame `public/turn/` me hain (t00.webp se t23.webp). Asli machine ka turntable chahiye ho to usi naam se 24 photo rakh do, har ek 15 degree ghuma kar.

## Rang aur font

`app/globals.css` ke upar `:root` me saare rang hain. `--accent` (orange) aur `--cool` (neela) wahi do roshniyan hain jo renders me machine ke peechhe se aati hain. `body::before` me inhi ka halka glow poore page par rehta hai. Machines ka neela rang renders ke andar hai, wo sirf dobara render karne se badlega.

## Dhyan rakho

- Company ka naam, phone number, address aur saare numbers (2,400+ machines, 18 countries, specs) sample hain. Client ko dikhane se pehle bata do ki ye demo data hai, aur asli site me unka asli data lagega.
- Footer me "Website design demo by Optima Web Design" likha hai. Asli client site me hata dena (`components/Sections.tsx`, `Footer`).
