# Phantom Wrap Africa - Pitch: Comparison Facts & Demo Script

---

## Part 1: Comparison Facts - Why Our Implementation Is Superior

### The Core Difference

Phantom Wrap's simulator uses pre-built 3D car models. The customer picks from 6 generic vehicle types (Sedan, SUV, Mini SUV, Pickup, Coupe, Hatchback) and applies colors to a rendered model. They never see their own car. Our system lets customers upload a photo of their actual vehicle and uses Google Gemini AI to generate a photorealistic preview of the modifications on that exact car.

### Fact-by-Fact Breakdown

**1. Their car vs. a generic model**
Phantom Wrap shows a generic 3D Mercedes regardless of what the customer actually drives. A customer with a Toyota Prado, BMW X5, or Subaru Forester sees a Mercedes sedan. Our system processes the customer's actual vehicle photo, so the result is personally relevant and emotionally compelling.

**2. Service coverage: 2 vs. 7+**
Phantom Wrap offers exactly 2 services: Wrap and Tint. Our system covers 7 distinct services: vinyl wrap, paint color shift, vinyl blackout (chrome delete), window tint, rim powder coating, ceramic coating, and paint correction. That means a customer exploring chrome delete or rim color changes has zero options on their simulator.

**3. Wrap brand catalog depth**
Phantom Wrap shows unlabelled color swatches with no brand attribution. Our system features a real catalog of 60+ colors from 4 actual wrap brands: 3M, Avery Dennison, Orafol, and TeckWrap. Each color has its real product name (e.g., "3M Gloss Dragon Fire Red," "Avery Satin Khaki Green"). When a customer walks in asking for a specific 3M color, our system can show it.

**4. Finish variety: 3 vs. 5**
Phantom Wrap offers Gloss, Satin, and Matte. Our system adds Chrome and Carbon Fiber finishes, which are some of the most visually dramatic and popular upgrade options.

**5. Tint precision**
Phantom Wrap lists 6 named 3M products (Crystalline 70, Ceramic IR 35, Obsidian 20, Obsidian 05, Clear Security, OEM Clear). Our system lets customers choose by darkness percentage (5%, 20%, 35%, 50%) and separately control side windows vs. windshield, which is how customers actually think about tint ("I want limo tint on the sides but light on the windshield").

**6. Chrome delete / blackout capability**
Phantom Wrap has no blackout feature at all. Our system lets customers select exactly which chrome zones to black out: front grille, window trim, bumper chrome, trunk chrome and diffuser, roof, and side mirrors. This is a high-margin service that their simulator completely ignores.

**7. Combo previews**
Phantom Wrap can only show one modification at a time. Our system supports combo previews: a customer can see what their car looks like with a matte wrap + blacked out chrome + tinted windows, all in one image. This drives higher average order values because the customer visualizes the full transformation.

**8. Before/After toggle**
Our system includes a Before/After comparison toggle so customers can instantly flip between their original car and the modified version. Phantom Wrap has no comparison feature.

**9. Conversion path: WhatsApp integration**
Every preview in our system has a direct WhatsApp booking button pre-filled with the exact service the customer was viewing. The customer goes from "I like this" to "I'm messaging the shop" in one tap. Phantom Wrap has a generic WhatsApp button on the page, not tied to the specific configuration the customer built.

**10. Mobile-first with camera capture**
Our system has dedicated camera and gallery upload buttons. A customer can walk up to their car in the parking lot, snap a photo, and preview modifications on the spot. Phantom Wrap's 3D simulator is WebGL-heavy, slow to load, and doesn't use the customer's car at all.

**11. AI-powered photorealism**
Phantom Wrap recolors a 3D model by swapping material textures. It looks like a video game. Our system uses Google Gemini's image generation to produce photorealistic results that account for the car's actual lighting, reflections, shadows, and surface geometry.

**12. Custom color picker**
Beyond the catalog, our system includes a custom color picker so customers can dial in any hex color they want. Phantom Wrap limits you to their preset swatches.

**13. Performance and accessibility**
Phantom Wrap's WebGL 3D renderer requires a capable GPU, takes 10+ seconds to load the model, and struggles on older phones. Our system processes images server-side and works on any device with a camera and a browser.

**14. Intelligent model selection**
Our backend automatically routes requests to the optimal AI model: standard (Gemini 2.5 Flash) for straightforward edits like color swaps, and premium (Gemini 3.1 Flash) for complex jobs like rim swaps and ceramic coating. This balances speed, cost, and quality automatically.

**15. Production-grade reliability**
Our system includes IP-based and global rate limiting, exponential backoff with retry logic, request timeouts, input sanitization against prompt injection, and image validation. It is built for real commercial traffic, not a demo.

---

## Part 2: Demo Video Script

**Format:** Screen recording with voiceover, ~2-3 minutes
**Tone:** Confident, direct, professional. Not salesy.

---

**[SCREEN: Open phantomwrapafrica.com/simulator]**

**VOICEOVER:**
"Hey, this is Chao. I build automotive websites, and I want to show you something that could change how your customers interact with Phantom Wrap online.

Let me start with your current simulator."

**[SCREEN: Click "Start Simulation," select Sedan, wait for 3D model to load]**

"Right now, when a customer visits your simulator, they pick a vehicle type, and they get this. A generic 3D car model. They can change the wrap color..."

**[SCREEN: Click WRAP, pick a color, show it apply]**

"...and they can change the tint."

**[SCREEN: Click TINT, pick 3M Obsidian 05]**

"But here's the problem. This isn't their car. A customer driving a Range Rover is looking at a Mercedes. A customer with a Subaru is looking at a Mercedes. There's no personal connection, and personal connection is what drives bookings.

Now let me show you what I've built."

**[SCREEN: Switch to Ultrashine Auto site, open the AI Preview feature]**

"This is an AI-powered preview system I developed. Instead of a generic 3D model, the customer uploads a photo of their actual car."

**[SCREEN: Upload a car photo, show it load]**

"Now watch. I select vinyl wrap, choose 3M as the brand, pick Gloss Dragon Fire Red..."

**[SCREEN: Navigate through Brand > Finish > Color selection]**

"...and the AI generates a photorealistic preview of that exact wrap on that exact car. Not a 3D render. A realistic image that shows the wrap on their vehicle, with their reflections, their lighting, their angle."

**[SCREEN: Show the AI result rendering, then use Before/After toggle]**

"And they get a Before and After toggle, so they can flip back and forth and really see the transformation.

But wraps and tint aren't the only services you offer. Let me show you what else this system can do."

**[SCREEN: Switch to Blackout/Chrome Delete service]**

"Chrome delete. The customer picks exactly which zones to black out - front grille, window trim, bumper, trunk, mirrors, roof - and the AI shows them the result. Your current simulator doesn't have this at all."

**[SCREEN: Show blackout result]**

"Window tint with percentage control - 5% limo, 20% dark, 35% medium, 50% light - and separate controls for side windows versus windshield."

**[SCREEN: Switch to Tint controls, show options]**

"Rim powder coating with a full color palette."

**[SCREEN: Switch to Rims, show color grid]**

"Ceramic coating preview. Paint correction preview. Seven services total versus your two.

And here's the real conversion driver."

**[SCREEN: Show the combo preview feature if available, or show the WhatsApp button]**

"Every single preview has a WhatsApp button that's pre-loaded with the exact service the customer was looking at. They go from browsing to messaging your team in one tap. No friction.

So to recap. Your current simulator shows a generic 3D model with two services. What I'm proposing gives your customers their actual car, seven services, real brand catalogs from 3M, Avery, Orafol, and TeckWrap, and a direct booking path through WhatsApp.

I built this system. I can implement it on your site. If you're interested, let's have a conversation."

**[SCREEN: End card with your contact details]**

"Reach me on WhatsApp or email. I'll walk you through the full technical details. Thanks for watching."

**[END]**

---

### Recording Tips

- Record the Phantom Wrap simulator first, then your site, so the contrast is clear
- Use a clean, steady screen recording (OBS or Loom work well)
- Keep your voiceover pace conversational, not rushed
- If the AI preview takes a few seconds to generate, let it - the loading state with the progress bar actually looks impressive
- Show at least 2-3 different services on your site to drive home the breadth advantage
- End with a clear call to action and your WhatsApp number on screen
